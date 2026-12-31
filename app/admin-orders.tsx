import { Ionicons } from "@expo/vector-icons";
import { collection, doc, onSnapshot, orderBy, query, runTransaction, serverTimestamp, updateDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import { ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { db } from "../firebase/firebaseConfig";
import { adminStyles as styles } from "../lib/adminStyles";
import { showAlert } from "../lib/alert";

const FILTERS = ["All", "Pending", "Approved", "Completed", "Rejected", "History"];
const BADGES: Record<string, object> = {
  Pending: styles.pendingBadge,
  Approved: styles.approvedBadge,
  Completed: styles.completedBadge,
  Rejected: styles.rejectedBadge,
};

export default function AdminOrders() {
  const [orders, setOrders] = useState<any[]>([]);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");

  useEffect(
    () =>
      onSnapshot(
        query(collection(db, "orders"), orderBy("createdAt", "desc")),
        (snap) => setOrders(snap.docs.map((d) => ({ ...d.data(), id: d.id }))),
        (error) => showAlert("Unable to load orders", error.message)
      ),
    []
  );

  // "History" holds orders the admin deleted; the other tabs hide them
  const inTab = (o: any, tab: string) =>
    tab === "History" ? !!o.archived : !o.archived && (tab === "All" || o.status === tab);

  const shown = orders.filter(
    (o) =>
      inTab(o, filter) &&
      [o.id, o.customerName, o.studentId, o.customerEmail].join(" ").toLowerCase().includes(search.trim().toLowerCase())
  );

  function confirm(title: string, message: string, action: () => Promise<unknown>) {
    showAlert(title, message, [
      { text: "Cancel", style: "cancel" },
      { text: "Confirm", onPress: () => { action().catch((e) => showAlert("Update Failed", e.message)); } },
    ]);
  }

  // rejecting an order puts its items back into stock
  const reject = (order: any) =>
    runTransaction(db, async (tx) => {
      const orderRef = doc(db, "orders", order.id);
      const current = (await tx.get(orderRef)).data();
      if (!current || current.status === "Rejected" || current.status === "Completed") return;
      const totals = new Map<string, number>();
      (current.items ?? []).forEach((i: any) => totals.set(i.productId, (totals.get(i.productId) ?? 0) + i.quantity));
      const restock = [];
      for (const [id, quantity] of totals) {
        const ref = doc(db, "products", id);
        const snap = await tx.get(ref);
        if (snap.exists()) restock.push({ ref, stock: Number(snap.data().stock ?? 0) + quantity });
      }
      restock.forEach(({ ref, stock }) => tx.update(ref, { stock, updatedAt: serverTimestamp() }));
      tx.update(orderRef, { status: "Rejected", updatedAt: serverTimestamp() });
    });

  const change = (order: any, data: object) =>
    updateDoc(doc(db, "orders", order.id), { ...data, updatedAt: serverTimestamp() });

  function actionButton(label: string, icon: any, style: object, onPress: () => void) {
    return (
      <TouchableOpacity style={[styles.statusButton, style]} onPress={onPress}>
        <Text style={styles.buttonText}><Ionicons name={icon} size={16} /> {label}</Text>
      </TouchableOpacity>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <TextInput style={styles.input} placeholder="Search name, student ID or order ID" value={search} onChangeText={setSearch} />
      <View style={[styles.categoryContainer, { marginTop: 0, marginBottom: 16 }]}>
        {FILTERS.map((tab) => (
          <TouchableOpacity key={tab} style={[styles.categoryButton, filter === tab && styles.selectedCategoryButton]} onPress={() => setFilter(tab)}>
            <Text style={[styles.categoryText, filter === tab && styles.selectedCategoryText]}>
              {tab} ({orders.filter((o) => inTab(o, tab)).length})
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      {shown.length === 0 && <Text style={styles.emptyText}>No orders found.</Text>}
      {shown.map((order) => {
        const done = order.status === "Completed" || order.status === "Rejected";
        return (
          <View key={order.id} style={styles.card}>
            <View style={styles.orderHeader}>
              <View style={styles.productInfo}>
                <Text style={styles.orderId}>{order.customerName}</Text>
                <Text style={styles.date}>
                  #{order.id.slice(0, 8)} · {order.createdAt?.toDate?.().toLocaleDateString() ?? ""}
                </Text>
              </View>
              <View style={[styles.statusBadge, BADGES[order.status]]}>
                <Text style={styles.statusText}>{order.status}</Text>
              </View>
            </View>
            <Text style={styles.infoText}>{[order.studentId, order.phone, order.customerEmail].filter(Boolean).join(" · ")}</Text>
            <Text style={styles.infoText}>{[order.deliveryMethod, order.paymentMethod].filter(Boolean).join(" · ")}</Text>
            {!!order.notes && <Text style={styles.infoText}>Note: {order.notes}</Text>}
            <View style={styles.divider} />
            {(order.items ?? []).map((item: any, index: number) => (
              <View key={index} style={styles.productRow}>
                <Text style={styles.productInfo}>{item.quantity} × {item.name} ({item.size})</Text>
                <Text style={styles.subtotal}>RM {(item.price * item.quantity).toFixed(2)}</Text>
              </View>
            ))}
            <Text style={styles.total}>RM {Number(order.totalAmount ?? 0).toFixed(2)}</Text>
            <View style={styles.actionRow}>
              {order.archived ? (
                actionButton("Restore", "arrow-undo-outline", styles.editButton, () =>
                  confirm("Restore Order", "Move this order back to the main list?", () => change(order, { archived: false })))
              ) : (
                <>
                  {order.status === "Pending" &&
                    actionButton("Approve", "checkmark-outline", styles.approveButton, () =>
                      confirm("Approve Order", "Accept this order?", () => change(order, { status: "Approved" })))}
                  {order.status === "Approved" &&
                    actionButton("Complete", "checkmark-done-outline", styles.completeButton, () =>
                      confirm("Complete Order", "Has the student received it?", () => change(order, { status: "Completed" })))}
                  {!done &&
                    actionButton("Reject", "close-outline", styles.rejectButton, () =>
                      confirm("Reject Order", "Reject and return the items to stock?", () => reject(order)))}
                  {done &&
                    actionButton("Delete", "trash-outline", styles.deleteButton, () =>
                      confirm("Delete Order", "It will move to History.", () => change(order, { archived: true })))}
                </>
              )}
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
}
