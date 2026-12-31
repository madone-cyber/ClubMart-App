import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  collection,
  onSnapshot,
  orderBy,
  query,
  where,
} from "firebase/firestore";

import { auth, db } from "../firebase/firebaseConfig";

type OrderItem = {
  productId: string;
  name: string;
  size: string;
  price: number;
  quantity: number;
  subtotal: number;
};

type Order = {
  id: string;
  customerName: string;
  studentId: string;
  totalAmount: number;
  totalItems: number;
  paymentMethod: string;
  deliveryMethod: string;
  status: string;
  createdAt?: {
    toDate: () => Date;
  };
  items: OrderItem[];
};

export default function OrdersScreen() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const currentUser = auth.currentUser;

    if (!currentUser) {
      setLoading(false);
      return;
    }

    const ordersQuery = query(
      collection(db, "orders"),
      where("userId", "==", currentUser.uid),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(
      ordersQuery,
      (snapshot) => {
        const orderList = snapshot.docs.map((orderDocument) => ({
          id: orderDocument.id,
          ...(orderDocument.data() as Omit<Order, "id">),
        }));

        setOrders(orderList);
        setLoading(false);
      },
      (error) => {
        console.log(
          "ORDER HISTORY ERROR:",
          error.code,
          error.message
        );

        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  function formatDate(order: Order) {
    if (!order.createdAt) {
      return "Processing...";
    }

    return order.createdAt.toDate().toLocaleString();
  }

  function getStatusStyle(status: string) {
    const normalizedStatus = status.toLowerCase();

    if (normalizedStatus === "completed") {
      return styles.completedStatus;
    }

    if (normalizedStatus === "approved") {
      return styles.approvedStatus;
    }

    if (
      normalizedStatus === "rejected" ||
      normalizedStatus === "cancelled"
    ) {
      return styles.rejectedStatus;
    }

    return styles.pendingStatus;
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator
          size="large"
          color="#172554"
        />

        <Text style={styles.loadingText}>
          Loading your orders...
        </Text>
      </SafeAreaView>
    );
  }

  if (orders.length === 0) {
    return (
      <SafeAreaView style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>
          No Orders Yet
        </Text>

        <Text style={styles.emptyText}>
          Your completed orders will appear here.
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.container}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>My Orders</Text>

            <Text style={styles.subtitle}>
              Track your ClubMart purchases.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.topRow}>
              <View style={styles.orderInfo}>
                <Text style={styles.orderId}>
                  Order #{item.id.slice(0, 8).toUpperCase()}
                </Text>

                <Text style={styles.date}>
                  {formatDate(item)}
                </Text>
              </View>

              <View
                style={[
                  styles.statusBadge,
                  getStatusStyle(item.status),
                ]}
              >
                <Text style={styles.statusText}>
                  {item.status}
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            {item.items?.map((product, index) => (
              <View
                key={`${product.productId}-${product.size}-${index}`}
                style={styles.itemRow}
              >
                <View style={styles.itemDetails}>
                  <Text style={styles.itemName}>
                    {product.name}
                  </Text>

                  <Text style={styles.itemInfo}>
                    Size: {product.size}
                  </Text>

                  <Text style={styles.itemInfo}>
                    RM {Number(product.price).toFixed(2)} ×{" "}
                    {product.quantity}
                  </Text>
                </View>

                <Text style={styles.itemSubtotal}>
                  RM {Number(product.subtotal).toFixed(2)}
                </Text>
              </View>
            ))}

            <View style={styles.divider} />

            <Text style={styles.summaryText}>
              Total items: {item.totalItems}
            </Text>

            <Text style={styles.summaryText}>
              Delivery: {item.deliveryMethod}
            </Text>

            <Text style={styles.summaryText}>
              Payment: {item.paymentMethod}
            </Text>

            <Text style={styles.total}>
              Total: RM {Number(item.totalAmount).toFixed(2)}
            </Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#fafafa",},

  container: {
    padding: 18,
    paddingBottom: 40,
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
  },

  header: {
    marginBottom: 20,},

  title: {
    fontSize: 29,
    fontWeight: "700",
    color: "#172554",},

  subtitle: {
    marginTop: 6,
    fontSize: 15,
    color: "#555555",},

  card: {
    marginBottom: 16,
    padding: 18,
    borderRadius: 10,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },

  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",},

  orderInfo: {
    flex: 1,
    marginRight: 10,},

  orderId: {
    fontSize: 18,
    fontWeight: "700",
    color: "#172554",},

  date: {
    marginTop: 5,
    fontSize: 13,
    color: "#666666",},

  statusBadge: {
    paddingVertical: 7,
    paddingHorizontal: 11,
    borderRadius: 10,},

  pendingStatus: {
    backgroundColor: "#f59e0b",},

  approvedStatus: {
    backgroundColor: "#172554",},

  completedStatus: {
    backgroundColor: "#16a34a",},

  rejectedStatus: {
    backgroundColor: "#dc2626",},

  statusText: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "700",},

  divider: {
    height: 1,
    marginVertical: 15,
    backgroundColor: "#e5e7eb",},

  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 14,},

  itemDetails: {
    flex: 1,
    marginRight: 10,},

  itemName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#222222",},

  itemInfo: {
    marginTop: 4,
    fontSize: 14,
    color: "#555555",},

  itemSubtotal: {
    fontSize: 15,
    fontWeight: "700",
    color: "#172554",},

  summaryText: {
    marginBottom: 6,
    fontSize: 14,
    color: "#444444",},

  total: {
    marginTop: 10,
    fontSize: 21,
    fontWeight: "700",
    color: "#172554",},

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fafafa",},

  loadingText: {
    marginTop: 12,
    color: "#555555",},

  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    backgroundColor: "#fafafa",},

  emptyTitle: {
    fontSize: 27,
    fontWeight: "700",
    color: "#172554",},

  emptyText: {
    marginTop: 10,
    fontSize: 15,
    textAlign: "center",
    color: "#555555",},
});