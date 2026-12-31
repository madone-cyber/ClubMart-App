import { Ionicons } from "@expo/vector-icons";
import { router, Stack, usePathname } from "expo-router";
import { useFonts } from "expo-font";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import { ActivityIndicator, TouchableOpacity } from "react-native";
import { auth, db } from "../firebase/firebaseConfig";

import CartProvider from "../context/CartContext";
import { OrderProvider } from "../context/OrderContext";

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(Ionicons.font);
  const path = usePathname();
  const [session, setSession] = useState<{ uid: string | null; role?: string }>();

  useEffect(
    () =>
      onAuthStateChanged(auth, async (user) => {
        if (!user) return setSession({ uid: null });
        const snap = await getDoc(doc(db, "users", user.uid)).catch(() => null);
        setSession({ uid: user.uid, role: snap?.data()?.role ?? "student" });
      }),
    []
  );

  useEffect(() => {
    // wait until the session matches the signed-in user
    if (!session || session.uid !== (auth.currentUser?.uid ?? null)) return;
    const isAdmin = session.role === "admin";
    if (!session.uid) {
      if (path !== "/" && path !== "/signup") router.replace("/");
    } else if (path === "/") {
      router.replace(isAdmin ? "/admin-dashboard" : "/home");
    } else if (path.startsWith("/admin") && !isAdmin) {
      router.replace("/home");
    }
  }, [session, path]);

  if (!session || (!fontsLoaded && !fontError)) return <ActivityIndicator size="large" style={{ flex: 1 }} />;

  return (
    <CartProvider>
      <OrderProvider>
        <Stack
          screenOptions={{
            headerTitleAlign: "center",
          headerBackVisible: false,
          headerLeft: () => (
            <TouchableOpacity
              accessibilityLabel="Back"
              style={{ padding: 8, marginLeft: 4 }}
              onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
            >
              <Ionicons name="arrow-back" size={24} color="#172554" />
            </TouchableOpacity>
          ),
          headerShadowVisible: false,
          headerStyle: { backgroundColor: "#ffffff" },
          headerTintColor: "#172554",
          contentStyle: { backgroundColor: "#fafafa" },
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
              headerShown: false,
              title: "ClubMart",
              headerBackVisible: false,
              headerLeft: () => null,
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
              headerLeft: () => null,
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
          <Stack.Screen name="admin-users" options={{ title: "Manage Users" }} />
        </Stack>
      </OrderProvider>
    </CartProvider>
  );
}