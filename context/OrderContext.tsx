import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";

export type Order = {
  id: string;
  customer: string;
  total: number;
  payment: string;
  delivery: string;
  date: string;
};

type OrderContextType = {
  orders: Order[];
  addOrder: (order: Order) => void;
};

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export function OrderProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<Order[]>([]);

  function addOrder(order: Order) {
    setOrders((current) => [order, ...current]);
  }

  return (
    <OrderContext.Provider value={{ orders, addOrder }}>
      {children}
    </OrderContext.Provider>
  );
}

export function useOrders() {
  const context = useContext(OrderContext);

  if (!context) {
    throw new Error("useOrders must be used inside OrderProvider");
  }

  return context;
}