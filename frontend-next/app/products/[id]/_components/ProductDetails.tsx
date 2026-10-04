"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ProductImage } from "@/components/ProductImage";
import { Spinner } from "@/components/Spinner";
import { ShoppingCart } from "lucide-react";

interface ProductDetailsProduct {
  id: number;
  name: string;
  price: number;
  stock: number;
  image?: string;
  description?: string;
}

interface ProductDetailsProps {
  product: ProductDetailsProduct;
  canBuy: boolean;
  adding: boolean;
  onAdd: () => void;
}

export function ProductDetails({ product, canBuy, adding, onAdd }: ProductDetailsProps) {
  return (
    <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
      <Card className="overflow-hidden border-0 shadow-xl pt-0">
        <div className="relative h-80 md:h-[28rem]">
          <ProductImage src={product.image} alt={product.name} className="w-full h-full" />
        </div>
      </Card>

      <div className="space-y-6">
        <div>
          <Link
            href="/products"
            className="text-sm text-zinc-500 hover:text-blue-600 transition-colors mb-2 inline-block"
          >
            ← All products
          </Link>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            {product.name}
          </h1>
          <p className="text-sm text-zinc-500 mt-2">
            {product.stock > 0 ? (
              <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                {product.stock} in stock
              </span>
            ) : (
              <span className="text-red-500 font-medium">Out of stock</span>
            )}
          </p>
        </div>

        <p className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent tabular-nums">
          ${Number(product.price).toFixed(2)}
        </p>

        {product.description && (
          <Card className="border-0 shadow-md bg-white/80 dark:bg-zinc-900/80">
            <CardContent className="p-5">
              <h3 className="font-semibold mb-2 text-zinc-800 dark:text-zinc-200">Description</h3>
              <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">{product.description}</p>
            </CardContent>
          </Card>
        )}

        <div className="pt-2">
          {canBuy ? (
            <Button
              className="w-full sm:w-auto min-w-[200px] h-12 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0 shadow-md hover:shadow-lg transition-all duration-300"
              onClick={onAdd}
              disabled={product.stock === 0 || adding}
            >
              {adding ? (
                <span className="flex items-center gap-2">
                  <Spinner className="w-4 h-4" />
                  Adding...
                </span>
              ) : (
                <>
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  Add to Cart
                </>
              )}
            </Button>
          ) : (
            <p className="text-sm text-zinc-500">
              <Link href="/login" className="text-blue-600 hover:underline">
                Login
              </Link>{" "}
              to add to cart
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
