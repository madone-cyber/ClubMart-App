import { showAlert } from "../lib/alert";
import { useEffect, useState } from "react";

import {
  ActivityIndicator,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";

import { db } from "../firebase/firebaseConfig";

type OrderItem = {
  productId: string;
  name: string;
  size?: string;
  price: number;
  quantity: number;
  subtotal?: number;
};

type Order = {
  id: string;
  customerName: string;
  studentId: string;
  phone?: string;
  customerEmail?: string;
  totalAmount: number;
  totalItems?: number;
  paymentMethod: string;
  deliveryMethod: string;
  status: string;
  items: OrderItem[];
  createdAt?: {
    toDate: () => Date;
  };
};

export default function AdminOrdersScreen() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    const ordersQuery = query(
      collection(db, "orders"),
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
        console.log("ADMIN ORDER ERROR:", error);

        showAlert(
          "Error",
          "Unable to load orders."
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
    const normalizedStatus = status?.toLowerCase();

    if (normalizedStatus === "approved") {
      return styles.approvedBadge;
    }

    if (normalizedStatus === "completed") {
      return styles.completedBadge;
    }

    if (normalizedStatus === "rejected") {
      return styles.rejectedBadge;
    }

    return styles.pendingBadge;
  }

  async function updateOrderStatus(
    orderId: string,
    newStatus: string
  ) {
    try {
      setUpdatingId(orderId);

      await updateDoc(
        doc(db, "orders", orderId),
        {
          status: newStatus,
          updatedAt: serverTimestamp(),
        }
      );

      showAlert(
        "Order Updated",
        `Order status changed to ${newStatus}.`
      );
    } catch (error) {
      console.log("UPDATE STATUS ERROR:", error);

      showAlert(
        "Update Failed",
        "Unable to update the order status."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  function confirmStatusUpdate(
    orderId: string,
    newStatus: string
  ) {
    showAlert(
      "Update Order",
      `Change this order to ${newStatus}?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Confirm",
          onPress: () =>
            updateOrderStatus(orderId, newStatus),
        },
      ]
    );
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator
          size="large"
          color="#172554"
        />

        <Text style={styles.loadingText}>
          Loading orders...
        </Text>
      </SafeAreaView>
    );
  }

  if (orders.length === 0) {
    return (
      <SafeAreaView style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>
          No Orders
        </Text>

        <Text style={styles.emptyText}>
          Student orders will appear here.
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
            <Text style={styles.pageTitle}>
              Manage Orders
            </Text>

            <Text style={styles.subtitle}>
              Review and update student orders.
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const isUpdating = updatingId === item.id;

          return (
            <View style={styles.card}>
              <View style={styles.topRow}>
                <View style={styles.orderHeader}>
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
                    {item.status || "Pending"}
                  </Text>
                </View>
              </View>

              <View style={styles.divider} />

              <Text style={styles.sectionTitle}>
                Customer Information
              </Text>

              <Text style={styles.infoText}>
                Name: {item.customerName || "-"}
              </Text>

              <Text style={styles.infoText}>
                Student ID: {item.studentId || "-"}
              </Text>

              <Text style={styles.infoText}>
                Phone: {item.phone || "-"}
              </Text>

              <Text style={styles.infoText}>
                Email: {item.customerEmail || "-"}
              </Text>

              <View style={styles.divider} />

              <Text style={styles.sectionTitle}>
                Ordered Products
              </Text>

              {item.items?.map((product, index) => {
                const subtotal =
                  product.subtotal ??
                  Number(product.price) *
                    Number(product.quantity);

                return (
                  <View
                    key={`${product.productId}-${index}`}
                    style={styles.productRow}
                  >
                    <View style={styles.productDetails}>
                      <Text style={styles.productName}>
                        {product.name}
                      </Text>

                      {product.size ? (
                        <Text style={styles.productInfo}>
                          Size: {product.size}
                        </Text>
                      ) : null}

                      <Text style={styles.productInfo}>
                        RM {Number(product.price).toFixed(2)} ×{" "}
                        {product.quantity}
                      </Text>
                    </View>

                    <Text style={styles.subtotal}>
                      RM {Number(subtotal).toFixed(2)}
                    </Text>
                  </View>
                );
              })}

              <View style={styles.divider} />

              <Text style={styles.infoText}>
                Delivery: {item.deliveryMethod || "-"}
              </Text>

              <Text style={styles.infoText}>
                Payment: {item.paymentMethod || "-"}
              </Text>

              <Text style={styles.total}>
                Total: RM{" "}
                {Number(item.totalAmount || 0).toFixed(2)}
              </Text>

              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={[
                    styles.statusButton,
                    styles.approveButton,
                    isUpdating && styles.disabledButton,
                  ]}
                  disabled={isUpdating}
                  onPress={() =>
                    confirmStatusUpdate(
                      item.id,
                      "Approved"
                    )
                  }
                >
                  <Text style={styles.buttonText}>
                    Approve
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.statusButton,
                    styles.completeButton,
                    isUpdating && styles.disabledButton,
                  ]}
                  disabled={isUpdating}
                  onPress={() =>
                    confirmStatusUpdate(
                      item.id,
                      "Completed"
                    )
                  }
                >
                  <Text style={styles.buttonText}>
                    Complete
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.statusButton,
                    styles.rejectButton,
                    isUpdating && styles.disabledButton,
                  ]}
                  disabled={isUpdating}
                  onPress={() =>
                    confirmStatusUpdate(
                      item.id,
                      "Rejected"
                    )
                  }
                >
                  <Text style={styles.buttonText}>
                    Reject
                  </Text>
                </TouchableOpacity>
              </View>

              {isUpdating ? (
                <Text style={styles.updatingText}>
                  Updating order...
                </Text>
              ) : null}
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#eef1f5",
  },

  container: {
    padding: 18,
    paddingBottom: 40,
  },

  header: {
    marginBottom: 20,
  },

  pageTitle: {
    fontSize: 29,
    fontWeight: "bold",
    color: "#172554",
  },

  subtitle: {
    marginTop: 6,
    fontSize: 15,
    color: "#555555",
  },

  card: {
    marginBottom: 18,
    padding: 18,
    borderRadius: 14,
    backgroundColor: "#ffffff",
  },

  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },

  orderHeader: {
    flex: 1,
    marginRight: 10,
  },

  orderId: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#172554",
  },

  date: {
    marginTop: 5,
    fontSize: 12,
    color: "#6b7280",
  },

  statusBadge: {
    paddingVertical: 7,
    paddingHorizontal: 11,
    borderRadius: 20,
  },

  pendingBadge: {
    backgroundColor: "#f59e0b",
  },

  approvedBadge: {
    backgroundColor: "#2563eb",
  },

  completedBadge: {
    backgroundColor: "#16a34a",
  },

  rejectedBadge: {
    backgroundColor: "#dc2626",
  },

  statusText: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "bold",
  },

  divider: {
    height: 1,
    marginVertical: 15,
    backgroundColor: "#e5e7eb",
  },

  sectionTitle: {
    marginBottom: 9,
    fontSize: 16,
    fontWeight: "bold",
    color: "#172554",
  },

  infoText: {
    marginBottom: 6,
    fontSize: 14,
    color: "#444444",
  },

  productRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 13,
  },

  productDetails: {
    flex: 1,
    marginRight: 10,
  },

  productName: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#222222",
  },

  productInfo: {
    marginTop: 4,
    fontSize: 13,
    color: "#555555",
  },

  subtotal: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#172554",
  },

  total: {
    marginTop: 10,
    fontSize: 20,
    fontWeight: "bold",
    color: "#172554",
  },

  buttonContainer: {
    marginTop: 16,
  },

  statusButton: {
    padding: 13,
    borderRadius: 8,
    marginBottom: 9,
  },

  approveButton: {
    backgroundColor: "#2563eb",
  },

  completeButton: {
    backgroundColor: "#16a34a",
  },

  rejectButton: {
    backgroundColor: "#dc2626",
  },

  disabledButton: {
    opacity: 0.5,
  },

  buttonText: {
    textAlign: "center",
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "bold",
  },

  updatingText: {
    marginTop: 5,
    textAlign: "center",
    color: "#555555",
  },

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#eef1f5",
  },

  loadingText: {
    marginTop: 12,
    color: "#555555",
  },

  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    backgroundColor: "#eef1f5",
  },

  emptyTitle: {
    fontSize: 27,
    fontWeight: "bold",
    color: "#172554",
  },

  emptyText: {
    marginTop: 9,
    color: "#555555",
  },
});