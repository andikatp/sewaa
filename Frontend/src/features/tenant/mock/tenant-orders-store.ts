import { create } from "zustand";
import { MOCK_TENANT_ORDERS } from "./tenant-mock";
import type { OrderStatus, TenantOrder } from "./types";

type TenantOrdersState = {
  orders: TenantOrder[];
  updateOrderStatus: (id: string, status: OrderStatus) => void;
};

export const useTenantOrders = create<TenantOrdersState>((set) => ({
  orders: MOCK_TENANT_ORDERS.map((o) => ({ ...o })),
  updateOrderStatus: (id, status) =>
    set((s) => ({
      orders: s.orders.map((o) => (o.id === id ? { ...o, status } : o)),
    })),
}));
