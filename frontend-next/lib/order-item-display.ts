import type { OrderItem } from "@/store/ordersSlice";

export function orderItemProductName(item: OrderItem): string {
  return item.product?.name ?? `Product #${item.productId}`;
}

export function orderItemProductImage(item: OrderItem): string | null | undefined {
  return item.product?.image;
}

export function orderItemProductLinkId(item: OrderItem): number {
  return item.product?.id ?? item.productId;
}
