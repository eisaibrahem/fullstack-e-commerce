"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { ProductImage } from "@/components/ProductImage";
import type { Order } from "@/store/ordersSlice";
import { orderItemProductImage, orderItemProductName } from "@/lib/order-item-display";

interface OrderCardProps {
  order: Order;
}

const MAX_THUMBS = 4;

export function OrderCard({ order }: OrderCardProps) {
  const itemCount = order.items.reduce((sum, i) => sum + i.quantity, 0);
  const visibleItems = order.items.slice(0, MAX_THUMBS);
  const extraCount = order.items.length - MAX_THUMBS;

  return (
    <Link href={`/orders/${order.id}`} className="block group">
      <Card className="border-0 shadow-md overflow-hidden transition-all duration-300 group-hover:shadow-xl group-hover:-translate-y-0.5">
        <CardContent className="p-5">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <p className="font-semibold text-lg text-zinc-900 dark:text-zinc-100">
                Order{" "}
                <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  #{order.id}
                </span>
              </p>
              <p className="text-sm text-zinc-500 mt-0.5">
                {new Date(order.createdAt).toLocaleDateString(undefined, {
                  dateStyle: "medium",
                })}
              </p>
            </div>
            <ChevronRight className="w-5 h-5 text-zinc-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
          </div>

          <div className="flex items-center gap-2 mb-4">
            {visibleItems.map((item) => (
              <div
                key={item.id}
                className="w-12 h-12 rounded-lg overflow-hidden ring-1 ring-zinc-200/80 dark:ring-zinc-700 shrink-0"
                title={orderItemProductName(item)}
              >
                <ProductImage
                  src={orderItemProductImage(item)}
                  alt={orderItemProductName(item)}
                  className="w-full h-full"
                />
              </div>
            ))}
            {extraCount > 0 && (
              <div className="w-12 h-12 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-xs font-semibold text-zinc-600 dark:text-zinc-300 shrink-0">
                +{extraCount}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between text-sm border-t border-zinc-100 dark:border-zinc-800 pt-4">
            <span className="text-zinc-500">
              {itemCount} {itemCount === 1 ? "item" : "items"} · {order.items.length}{" "}
              {order.items.length === 1 ? "product" : "products"}
            </span>
            <span className="text-lg font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent tabular-nums">
              ${Number(order.total).toFixed(2)}
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
