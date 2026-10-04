import {
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { v2 as cloudinary } from 'cloudinary';

function cloudinaryUploadErrorMessage(raw: string | undefined): string {
  if (!raw?.includes('403')) {
    return raw ?? 'Unknown Cloudinary error';
  }
  return (
    'Cloudinary rejected the upload. Set CLOUDINARY_UPLOAD_PRESET to a valid unsigned preset in Vercel, or grant upload (create) on the API key. ' +
    'See backend-nest/CLOUDINARY.md.'
  );
}

interface CloudinaryUploadResponse {
  secure_url: string;
  public_id: string;
  error?: { message: string };
}

@Injectable()
export class CloudinaryService {
  private readonly logger = new Logger(CloudinaryService.name);
  private configured = false;

  constructor() {
    this.tryConfigure();
  }

  private tryConfigure(): void {
    const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
    if (!CLOUDINARY_CLOUD_NAME?.trim() || !CLOUDINARY_API_KEY?.trim() || !CLOUDINARY_API_SECRET?.trim()) {
      return;
    }
    cloudinary.config({
      cloud_name: CLOUDINARY_CLOUD_NAME,
      api_key: CLOUDINARY_API_KEY,
      api_secret: CLOUDINARY_API_SECRET,
    });
    this.configured = true;
  }

  private ensureSignedConfigured(): void {
    if (!this.configured) {
      this.tryConfigure();
    }
    if (!this.configured) {
      throw new ServiceUnavailableException(
        'Cloudinary admin API is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET for delete operations.',
      );
    }
  }

  async uploadImage(file: { buffer?: Buffer; mimetype?: string }, folder: string) {
    if (!file?.buffer?.length) {
      throw new InternalServerErrorException(
        'Upload failed: file buffer is empty. Ensure Multer uses memoryStorage.',
      );
    }

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
    const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET?.trim();
    if (!cloudName || !uploadPreset) {
      throw new ServiceUnavailableException(
        'Cloudinary upload is not configured. Set CLOUDINARY_CLOUD_NAME and CLOUDINARY_UPLOAD_PRESET on the server (Vercel → Environment Variables), then redeploy.',
      );
    }

    const mime = file.mimetype?.match(/^image\//) ? file.mimetype : 'image/jpeg';
    const form = new FormData();
    form.append('file', new Blob([new Uint8Array(file.buffer)], { type: mime }), 'upload');
    form.append('upload_preset', uploadPreset);
    form.append('folder', folder);

    const url = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;
    let response: Response;
    try {
      response = await fetch(url, { method: 'POST', body: form });
    } catch (error: unknown) {
      const raw = error instanceof Error ? error.message : String(error);
      this.logger.error(`Cloudinary upload network error: ${raw}`);
      throw new InternalServerErrorException(`Image upload failed: ${raw}`);
    }

    const body = (await response.json()) as CloudinaryUploadResponse;
    if (!response.ok) {
      const raw = body.error?.message ?? `HTTP ${response.status}`;
      this.logger.error(`Cloudinary upload failed: ${raw}`);
      const message = `Image upload failed: ${cloudinaryUploadErrorMessage(raw)}`;
      if (response.status === 403 || raw.includes('403')) {
        throw new ForbiddenException(message);
      }
      throw new InternalServerErrorException(message);
    }

    if (!body.secure_url || !body.public_id) {
      throw new InternalServerErrorException('Image upload failed: empty response from Cloudinary');
    }

    return { url: body.secure_url, publicId: body.public_id };
  }

  async deleteImage(publicId: string) {
    this.ensureSignedConfigured();
    return new Promise<void>((resolve, reject) => {
      cloudinary.uploader.destroy(publicId, (error) => {
        if (error) {
          if (error.message?.includes('403')) {
            this.logger.warn(
              `Cloudinary delete skipped (API key lacks delete permission): ${publicId}`,
            );
            resolve();
            return;
          }
          this.logger.error(`Cloudinary delete failed: ${error.message}`, error.stack);
          reject(new InternalServerErrorException(`Image delete failed: ${error.message}`));
        } else {
          resolve();
        }
      });
    });
  }
}
