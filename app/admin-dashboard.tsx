import { Ionicons } from "@expo/vector-icons";
import { adminStyles as styles } from "../lib/adminStyles";
import { showAlert } from "../lib/alert";
import { useCallback, useState } from "react";

import {
  router,
  useFocusEffect,
} from "expo-router";

import {
  SafeAreaView,
  ScrollView,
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

        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
<View style={[styles.card, { flexGrow: 1, flexBasis: 240 }]}>
          <Ionicons name="shirt-outline" size={26} color="#172554" />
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
<Ionicons name="shirt-outline" size={16} />{"  "}
              Manage Products
            </Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.card, { flexGrow: 1, flexBasis: 240 }]}>
          <Ionicons name="receipt-outline" size={26} color="#172554" />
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
<Ionicons name="receipt-outline" size={16} />{"  "}
              Manage Orders
            </Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.card, { flexGrow: 1, flexBasis: 240 }]}>
          <Ionicons name="people-outline" size={26} color="#172554" />
          <Text style={styles.cardTitle}>User Management</Text>
          <Text style={styles.cardDescription}>View accounts and change roles.</Text>
          <TouchableOpacity style={styles.button} onPress={() => router.push("/admin-users")}>
            <Text style={styles.buttonText}>
<Ionicons name="people-outline" size={16} />{"  "}Manage Users</Text>
          </TouchableOpacity>
        </View>

        </View>

        <TouchableOpacity
          style={styles.refreshButton}
          onPress={loadDashboard}
          disabled={loading}
        >
          <Text style={styles.refreshText}>
<Ionicons name="refresh-outline" size={16} />{"  "}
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
<Ionicons name="log-out-outline" size={16} />{"  "}
            Logout
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
