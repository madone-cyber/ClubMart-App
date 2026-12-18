import { Stack } from "expo-router";

import CartProvider from "../context/CartContext";
import { OrderProvider } from "../context/OrderContext";

export default function RootLayout() {
  return (
    <CartProvider>
      <OrderProvider>
        <Stack
          screenOptions={{
            headerTitleAlign: "center",
          }}
        >
          <Stack.Screen
            name="index"
            options={{
              title: "ClubMart Login",
              headerShown: false,
            }}
          />

          <Stack.Screen
            name="profile"
            options={{
              title: "My Profile",
            }}
          />


          <Stack.Screen
            name="signup"
            options={{
              title: "Create Account",
            }}
          />

          <Stack.Screen
            name="home"
            options={{
              title: "ClubMart",
              headerBackVisible: false,
            }}
          />

          <Stack.Screen
            name="orders"
            options={{
              title: "My Orders",
            }}
          />

          <Stack.Screen
            name="products"
            options={{
              title: "Merchandise",
            }}
          />

          <Stack.Screen
            name="product-details"
            options={{
              title: "Product Details",
            }}
          />

          <Stack.Screen
            name="cart"
            options={{
              title: "Shopping Cart",
            }}
          />

          <Stack.Screen
            name="checkout"
            options={{
              title: "Checkout",
            }}
          />

          <Stack.Screen
            name="admin-dashboard"
            options={{
              title: "Admin Dashboard",
              headerBackVisible: false,
            }}
          />

          <Stack.Screen
            name="admin-products"
            options={{
              title: "Manage Products",
            }}
          />

          <Stack.Screen
            name="admin-orders"
            options={{
              title: "Manage Orders",
            }}
          />
        </Stack>
      </OrderProvider>
    </CartProvider>
  );
}