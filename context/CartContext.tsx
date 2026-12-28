import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import type { ReactNode } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase/firebaseConfig";

export type CartItem = {
  productId: string;
  name: string;
  size: string;
  price: number;
  quantity: number;
  stock?: number;
};

type CartContextType = {
  cartItems: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (
    productId: string,
    size: string
  ) => void;
  updateQuantity: (
    productId: string,
    size: string,
    quantity: number
  ) => void;
  clearCart: () => void;
  cartTotal: number;
  cartCount: number;
};

const CartContext = createContext<
  CartContextType | undefined
>(undefined);

type CartProviderProps = {
  children: ReactNode;
};

export default function CartProvider({
  children,
}: CartProviderProps) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  useEffect(
    () => onAuthStateChanged(auth, (user) => { if (!user) setCartItems([]); }),
    []
  );

  function addToCart(newItem: CartItem) {
    setCartItems((currentItems) => {
      const existingItem = currentItems.find(
        (item) =>
          item.productId === newItem.productId &&
          item.size === newItem.size
      );

      if (existingItem) {
        return currentItems.map((item) =>
          item.productId === newItem.productId &&
          item.size === newItem.size
            ? {
                ...item,
                quantity:
                  item.quantity + newItem.quantity,
              }
            : item
        );
      }

      return [...currentItems, newItem];
    });
  }

  function removeFromCart(
    productId: string,
    size: string
  ) {
    setCartItems((currentItems) =>
      currentItems.filter(
        (item) =>
          !(
            item.productId === productId &&
            item.size === size
          )
      )
    );
  }

  function updateQuantity(
    productId: string,
    size: string,
    quantity: number
  ) {
    if (quantity < 1) {
      removeFromCart(productId, size);
      return;
    }

    setCartItems((currentItems) =>
      currentItems.map((item) =>
        item.productId === productId &&
        item.size === size
          ? {
              ...item,
              // stock is shared by all sizes of one product
              quantity: Math.min(
                quantity,
                (item.stock ?? Infinity) -
                  currentItems
                    .filter((o) => o.productId === productId && o.size !== size)
                    .reduce((sum, o) => sum + o.quantity, 0)
              ),
            }
          : item
      )
    );
  }

  function clearCart() {
    setCartItems([]);
  }

  const cartTotal = cartItems.reduce(
    (total, item) =>
      total + item.price * item.quantity,
    0
  );

  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartTotal,
        cartCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (context === undefined) {
    throw new Error(
      "useCart must be used inside CartProvider"
    );
  }

  return context;
}