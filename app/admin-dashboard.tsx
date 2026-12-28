import { showAlert } from "../lib/alert";
import { useCallback, useState } from "react";

import {
  router,
  useFocusEffect,
} from "expo-router";

import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { signOut } from "firebase/auth";

import {
  collection,
  getDocs,
} from "firebase/firestore";

import { auth, db } from "../firebase/firebaseConfig";

export default function AdminDashboardScreen() {
  const [productCount, setProductCount] = useState(0);
  const [orderCount, setOrderCount] = useState(0);
  const [studentCount, setStudentCount] = useState(0);
  const [revenue, setRevenue] = useState(0);
  const [loading, setLoading] = useState(false);

  /*
    This runs every time the admin dashboard
    becomes active again.
  */
  useFocusEffect(
    useCallback(() => {
      loadDashboard();
    }, [])
  );

  async function loadDashboard() {
    try {
      setLoading(true);

      // Get all products
      const productSnapshot = await getDocs(
        collection(db, "products")
      );

      setProductCount(productSnapshot.size);

      // Get all orders
      const orderSnapshot = await getDocs(
        collection(db, "orders")
      );

      setOrderCount(orderSnapshot.size);

      // Calculate revenue from completed orders
      let totalRevenue = 0;

      orderSnapshot.forEach((orderDocument) => {
        const order = orderDocument.data();

        if (
          String(order.status).toLowerCase() ===
          "completed"
        ) {
          totalRevenue += Number(
            order.totalAmount || 0
          );
        }
      });

      setRevenue(totalRevenue);

      // Count student accounts
      const userSnapshot = await getDocs(
        collection(db, "users")
      );

      let students = 0;

      userSnapshot.forEach((userDocument) => {
        const user = userDocument.data();

        if (
          String(user.role).toLowerCase() ===
          "student"
        ) {
          students++;
        }
      });

      setStudentCount(students);
    } catch (error) {
      console.log(
        "DASHBOARD LOAD ERROR:",
        error
      );

      showAlert(
        "Dashboard Error",
        "Unable to load the latest dashboard statistics."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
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
                "Unable to log out. Please try again."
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
          <Text style={styles.title}>
            Admin Dashboard
          </Text>

          <Text style={styles.subtitle}>
            Manage ClubMart products and orders.
          </Text>

          {loading ? (
            <Text style={styles.loadingText}>
              Updating statistics...
            </Text>
          ) : null}
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statsCard}>
            <Text style={styles.statsNumber}>
              {productCount}
            </Text>

            <Text style={styles.statsLabel}>
              Products
            </Text>
          </View>

          <View style={styles.statsCard}>
            <Text style={styles.statsNumber}>
              {orderCount}
            </Text>

            <Text style={styles.statsLabel}>
              Orders
            </Text>
          </View>

          <View style={styles.statsCard}>
            <Text style={styles.statsNumber}>
              {studentCount}
            </Text>

            <Text style={styles.statsLabel}>
              Students
            </Text>
          </View>

          <View style={styles.statsCard}>
            <Text style={styles.revenueNumber}>
              RM {revenue.toFixed(2)}
            </Text>

            <Text style={styles.statsLabel}>
              Revenue
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            Merchandise Management
          </Text>

          <Text style={styles.cardDescription}>
            Add, view, update and delete campus merchandise.
          </Text>

          <TouchableOpacity
            style={styles.button}
            onPress={() =>
              router.push("/admin-products")
            }
          >
            <Text style={styles.buttonText}>
              Manage Products
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            Order Management
          </Text>

          <Text style={styles.cardDescription}>
            View student orders and update their status.
          </Text>

          <TouchableOpacity
            style={styles.button}
            onPress={() =>
              router.push("/admin-orders")
            }
          >
            <Text style={styles.buttonText}>
              Manage Orders
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.refreshButton}
          onPress={loadDashboard}
          disabled={loading}
        >
          <Text style={styles.refreshText}>
            {loading
              ? "Refreshing..."
              : "Refresh Dashboard"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <Text style={styles.buttonText}>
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
    backgroundColor: "#eef1f5",
  },

  container: {
    flexGrow: 1,
    padding: 22,
    paddingBottom: 40,
  },

  header: {
    marginTop: 20,
    marginBottom: 20,
  },

  title: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#172554",
  },

  subtitle: {
    marginTop: 7,
    fontSize: 15,
    color: "#555555",
  },

  loadingText: {
    marginTop: 8,
    fontSize: 13,
    color: "#2563eb",
  },

  statsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 8,
  },

  statsCard: {
    width: "48%",
    minHeight: 105,
    marginBottom: 14,
    padding: 18,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 12,
    backgroundColor: "#ffffff",
  },

  statsNumber: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#172554",
  },

  revenueNumber: {
    fontSize: 21,
    fontWeight: "bold",
    color: "#172554",
  },

  statsLabel: {
    marginTop: 6,
    fontSize: 15,
    color: "#555555",
  },

  card: {
    marginBottom: 16,
    padding: 20,
    borderRadius: 14,
    backgroundColor: "#ffffff",
  },

  cardTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#172554",
  },

  cardDescription: {
    marginTop: 7,
    marginBottom: 17,
    fontSize: 14,
    lineHeight: 21,
    color: "#555555",
  },

  button: {
    padding: 15,
    borderRadius: 9,
    backgroundColor: "#172554",
  },

  refreshButton: {
    marginTop: 4,
    padding: 15,
    borderWidth: 1,
    borderColor: "#172554",
    borderRadius: 9,
    backgroundColor: "#ffffff",
  },

  refreshText: {
    color: "#172554",
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
  },

  logoutButton: {
    marginTop: 14,
    marginBottom: 20,
    padding: 15,
    borderRadius: 9,
    backgroundColor: "#b91c1c",
  },

  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
  },
});