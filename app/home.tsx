import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { signOut } from "firebase/auth";
import { collection, limit, onSnapshot, orderBy, query } from "firebase/firestore";
import { useEffect, useState } from "react";
import { Image, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from "react-native";
import { useCart } from "../context/CartContext";
import { auth, db } from "../firebase/firebaseConfig";
import { showAlert } from "../lib/alert";

type Product = { id: string; name: string; club: string; price: number; image?: string };

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const wide = width >= 700;
  const { cartCount } = useCart();
  const [featured, setFeatured] = useState<Product[]>([]);

  useEffect(
    () =>
      onSnapshot(
        query(collection(db, "products"), orderBy("createdAt", "desc"), limit(4)),
        (snap) => setFeatured(snap.docs.map((d) => ({ ...(d.data() as Product), id: d.id }))),
        (error) => console.log("FEATURED ERROR:", error)
      ),
    []
  );

  function handleLogout() {
    showAlert(
      "Logout",
      "Are you sure you want to log out?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Logout",
          style: "destructive",
          onPress: async () => {
            try {
              await signOut(auth);
              router.replace("/");
            } catch {
              showAlert(
                "Logout Failed",
                "Unable to log out."
              );
            }
          },
        },
      ]
    );
  }

  const links = [
    { label: "Shop", icon: "shirt-outline", onPress: () => router.push("/products") },
    { label: cartCount ? `Cart (${cartCount})` : "Cart", icon: "cart-outline", onPress: () => router.push("/cart") },
    { label: "Orders", icon: "receipt-outline", onPress: () => router.push("/orders") },
    { label: "Profile", icon: "person-outline", onPress: () => router.push("/profile") },
    { label: "Logout", icon: "log-out-outline", onPress: handleLogout },
  ] as const;

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.nav}>
        <View style={[styles.navInner, !wide && { flexDirection: "column", gap: 10 }]}>
          <Text style={styles.brand}>ClubMart</Text>
          <View style={styles.links}>
            {links.map((link) => (
              <TouchableOpacity key={link.icon} style={styles.link} onPress={link.onPress}>
                <Ionicons name={link.icon} size={20} color="#172554" />
                <Text style={styles.linkText}>{link.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        <View style={[styles.banner, wide && { padding: 48 }]}>
          <Text style={[styles.bannerTitle, wide && { fontSize: 36 }]}>Support your campus club</Text>
          <Text style={styles.bannerText}>Official shirts, lanyards, bags and more.</Text>
          <TouchableOpacity style={styles.bannerButton} onPress={() => router.push("/products")}>
            <Text style={styles.bannerButtonText}>Shop now</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Featured products</Text>
        {featured.length === 0 && <Text style={styles.muted}>No products yet.</Text>}
        <View style={styles.grid}>
          {featured.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={[styles.card, { width: wide ? "23.5%" : "48%" }]}
              onPress={() => router.push({ pathname: "/product-details", params: { id: item.id } })}
            >
              <Image
                source={item.image?.startsWith("http") ? { uri: item.image } : require("../assets/images/tshirt.png")}
                style={styles.image}
                resizeMode="cover"
              />
              <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
              <Text style={styles.muted} numberOfLines={1}>{item.club}</Text>
              <Text style={styles.price}>RM {Number(item.price).toFixed(2)}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#fafafa" },
  nav: { backgroundColor: "#ffffff", borderBottomWidth: 1, borderColor: "#e5e7eb", padding: 14 },
  navInner: { width: "100%", maxWidth: 1040, alignSelf: "center", flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  brand: { fontSize: 20, fontWeight: "700", color: "#172554" },
  links: { flexDirection: "row", gap: 18 },
  link: { alignItems: "center", gap: 2 },
  linkText: { fontSize: 12, color: "#172554" },
  container: { width: "100%", maxWidth: 1040, alignSelf: "center", padding: 18, paddingBottom: 48 },
  banner: { backgroundColor: "#172554", borderRadius: 14, padding: 24, marginBottom: 28 },
  bannerTitle: { color: "#ffffff", fontSize: 26, fontWeight: "700" },
  bannerText: { color: "#cbd5e1", fontSize: 15, marginTop: 8, marginBottom: 18 },
  bannerButton: { backgroundColor: "#ffffff", alignSelf: "flex-start", borderRadius: 10, paddingVertical: 11, paddingHorizontal: 20 },
  bannerButtonText: { color: "#172554", fontWeight: "700" },
  sectionTitle: { fontSize: 18, fontWeight: "700", color: "#111827", marginBottom: 12 },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "flex-start", gap: "2%", rowGap: 12 },
  card: { backgroundColor: "#ffffff", borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 12, padding: 10 },
  image: { width: "100%", aspectRatio: 1, borderRadius: 8, marginBottom: 8 },
  name: { fontWeight: "600", color: "#111827" },
  muted: { color: "#6b7280", fontSize: 13, marginTop: 2 },
  price: { color: "#172554", fontWeight: "700", marginTop: 6 },
});
