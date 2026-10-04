"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchOrderById } from "@/store/ordersSlice";
import { Spinner } from "@/components/Spinner";
import { OrderDetailView } from "./_components/OrderDetailView";

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  const { currentOrder, currentStatus, currentError } = useAppSelector((state) => state.orders);

  const idParam = params.id;
  const orderId = typeof idParam === "string" ? parseInt(idParam, 10) : NaN;

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }
    if (!Number.isFinite(orderId) || orderId < 1) {
      router.push("/orders");
      return;
    }
    dispatch(fetchOrderById(orderId));
  }, [isAuthenticated, dispatch, router, orderId]);

  if (!isAuthenticated) return null;

  if (currentStatus === "loading" || (currentStatus === "idle" && !currentOrder)) {
    return (
      <div className="flex items-center justify-center py-16">
        <Spinner className="w-8 h-8 text-zinc-400" />
      </div>
    );
  }

  if (currentStatus === "rejected" || !currentOrder) {
    return (
      <div className="text-center py-16 space-y-4">
        <p className="text-red-500">{currentError ?? "Order not found."}</p>
        <button
          type="button"
          onClick={() => router.push("/orders")}
          className="text-sm text-blue-600 hover:underline"
        >
          Return to orders
        </button>
      </div>
    );
  }

  return <OrderDetailView order={currentOrder} />;
}
