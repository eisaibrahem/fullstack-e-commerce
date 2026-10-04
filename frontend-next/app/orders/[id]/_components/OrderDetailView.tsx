"use client";

import Link from "next/link";
import { ArrowLeft, Package } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProductImage } from "@/components/ProductImage";
import type { Order } from "@/store/ordersSlice";
import {
  orderItemProductImage,
  orderItemProductLinkId,
  orderItemProductName,
} from "@/lib/order-item-display";

interface OrderDetailViewProps {
  order: Order;
}

export function OrderDetailView({ order }: OrderDetailViewProps) {
  const itemCount = order.items.reduce((sum, i) => sum + i.quantity, 0);
  const formattedDate = new Date(order.createdAt).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/orders"
          className="inline-flex items-center gap-2 text-sm text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to orders
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Order{" "}
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                #{order.id}
              </span>
            </h1>
            <p className="text-zinc-500 mt-1">{formattedDate}</p>
          </div>
          <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400 px-3 py-1 text-sm font-medium border border-emerald-200/80 dark:border-emerald-800">
            <Package className="w-3.5 h-3.5" />
            Placed
          </span>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-lg font-semibold text-zinc-800 dark:text-zinc-200">Items</h2>
          {order.items.map((item) => {
            const name = orderItemProductName(item);
            const lineTotal = Number(item.price) * item.quantity;
            return (
              <Card
                key={item.id}
                className="border-0 shadow-md hover:shadow-lg transition-shadow overflow-hidden"
              >
                <CardContent className="p-4 sm:p-5 flex gap-4 sm:gap-5">
                  <Link
                    href={`/products/${orderItemProductLinkId(item)}`}
                    className="shrink-0 block w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden ring-1 ring-zinc-200/80 dark:ring-zinc-700"
                  >
                    <ProductImage
                      src={orderItemProductImage(item)}
                      alt={name}
                      className="w-full h-full"
                    />
                  </Link>
                  <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        href={`/products/${orderItemProductLinkId(item)}`}
                        className="font-semibold text-zinc-900 dark:text-zinc-100 hover:text-blue-600 dark:hover:text-blue-400 transition-colors line-clamp-2"
                      >
                        {name}
                      </Link>
                      <p className="text-sm text-zinc-500 mt-1">
                        ${Number(item.price).toFixed(2)} × {item.quantity}
                      </p>
                    </div>
                    <p className="text-lg font-bold tabular-nums sm:text-right shrink-0">
                      ${lineTotal.toFixed(2)}
                    </p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="lg:col-span-1">
          <Card className="border-0 shadow-lg sticky top-20">
            <CardHeader>
              <CardTitle>Order summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between text-sm text-zinc-600 dark:text-zinc-400">
                <span>Items</span>
                <span className="font-medium text-zinc-900 dark:text-zinc-100">{itemCount}</span>
              </div>
              <div className="flex justify-between text-sm text-zinc-600 dark:text-zinc-400">
                <span>Line items</span>
                <span className="font-medium text-zinc-900 dark:text-zinc-100">
                  {order.items.length}
                </span>
              </div>
              <div className="border-t pt-4 flex justify-between items-baseline">
                <span className="font-semibold">Total</span>
                <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent tabular-nums">
                  ${Number(order.total).toFixed(2)}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
