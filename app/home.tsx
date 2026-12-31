import { showAlert } from "../lib/alert";
import { router } from "expo-router";
import { signOut } from "firebase/auth";

import {
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { auth } from "../firebase/firebaseConfig";

export default function HomeScreen() {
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

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Image
            source={require("../assets/images/icon.png")}
            style={styles.logoImage}
            resizeMode="contain"
          />

          <Text style={styles.appName}>ClubMart</Text>

          <Text style={styles.welcome}>
            Welcome, Student!
          </Text>

          <Text style={styles.subtitle}>
            Browse official campus club merchandise.
          </Text>
        </View>

        <View style={styles.promotion}>
          <Text style={styles.promotionTitle}>
            Support Your Campus Club
          </Text>

          <Text style={styles.promotionText}>
            Purchase official shirts, lanyards, bags and
            other merchandise.
          </Text>
        </View>

        <Text style={styles.sectionTitle}>
          Main Menu
        </Text>

        <TouchableOpacity
          style={styles.menuCard}
          activeOpacity={0.8}
          onPress={() => router.push("/products")}
        >
          <Text style={styles.menuTitle}>
            View Merchandise
          </Text>

          <Text style={styles.menuDescription}>
            Browse all available club products.
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuCard}
          activeOpacity={0.8}
          onPress={() => router.push("/profile")}
        >
          <Text style={styles.menuTitle}>
            My Profile
          </Text>

          <Text style={styles.menuDescription}>
            View and update your account information.
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuCard}
          activeOpacity={0.8}
          onPress={() => router.push("/cart")}
        >
          <Text style={styles.menuTitle}>
            Shopping Cart
          </Text>

          <Text style={styles.menuDescription}>
            View the products you selected.
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuCard}
          activeOpacity={0.8}
          onPress={() => router.push("/orders")}
        >
          <Text style={styles.menuTitle}>
            My Orders
          </Text>

          <Text style={styles.menuDescription}>
            Check your previous and current orders.
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.logoutButton}
          activeOpacity={0.8}
          onPress={handleLogout}
        >
          <Text style={styles.logoutText}>
            Logout
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#fafafa",},

  container: {
    flexGrow: 1,
    padding: 22,
    paddingBottom: 40,
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
  },

  header: {
    marginTop: 10,
    marginBottom: 25,
    alignItems: "center",},

  logoImage: {
    width: 100,
    height: 100,},

  appName: {
    marginTop: 5,
    fontSize: 32,
    fontWeight: "700",
    textAlign: "center",
    color: "#172554",},

  welcome: {
    marginTop: 12,
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
    color: "#222222",},

  subtitle: {
    marginTop: 5,
    fontSize: 15,
    textAlign: "center",
    color: "#555555",},

  promotion: {
    padding: 20,
    borderRadius: 10,
    backgroundColor: "#172554",},

  promotionTitle: {
    fontSize: 21,
    fontWeight: "700",
    color: "#ffffff",},

  promotionText: {
    marginTop: 8,
    fontSize: 15,
    lineHeight: 22,
    color: "#e5e7eb",},

  sectionTitle: {
    marginTop: 28,
    marginBottom: 14,
    fontSize: 20,
    fontWeight: "700",
    color: "#222222",},

  menuCard: {
    marginBottom: 14,
    padding: 18,
    borderRadius: 10,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },

  menuTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#172554",},

  menuDescription: {
    marginTop: 6,
    fontSize: 14,
    lineHeight: 20,
    color: "#555555",},

  logoutButton: {
    marginTop: 15,
    marginBottom: 25,
    padding: 15,
    borderRadius: 10,
    backgroundColor: "#b91c1c",},

  logoutText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",},
});