import { showAlert } from "../lib/alert";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  doc,
  getDoc,
  runTransaction,
  collection,
  serverTimestamp,
} from "firebase/firestore";

import { auth, db } from "../firebase/firebaseConfig";

import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { useCart } from "../context/CartContext";

export default function CheckoutScreen() {
  const { cartItems, cartTotal, clearCart } = useCart();

  const [fullName, setFullName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [phone, setPhone] = useState("");

  const [deliveryMethod, setDeliveryMethod] =
    useState("Self Pickup");

  const [paymentMethod, setPaymentMethod] =
    useState("Cash on Pickup");

  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;
    getDoc(doc(db, "users", user.uid))
      .then((snap) => {
        const data = snap.data();
        if (!data) return;
        setFullName((v) => v || data.name || data.fullName || "");
        setStudentId((v) => v || data.studentId || "");
        setPhone((v) => v || data.phone || "");
      })
      .catch((error) => console.log("PREFILL ERROR:", error));
  }, []);

  const totalItems = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  function validateCheckout() {
    const cleanName = fullName.trim();
    const cleanStudentId = studentId.trim();
    const cleanPhone = phone.replace(/\D/g, "");

    if (!cleanName || !cleanStudentId || !cleanPhone) {
      showAlert(
        "Incomplete Information",
        "Please complete your name, student ID and phone number."
      );

      return false;
    }

    if (cleanName.length < 3) {
      showAlert(
        "Invalid Name",
        "Please enter your complete name."
      );

      return false;
    }

    const namePattern = /^[A-Za-zÀ-ÿ' .-]+$/;

    if (!namePattern.test(cleanName)) {
      showAlert(
        "Invalid Name",
        "Name should only contain letters, spaces, apostrophes or hyphens."
      );

      return false;
    }

    const studentIdPattern = /^[A-Za-z0-9]{6,20}$/;

    if (!studentIdPattern.test(cleanStudentId)) {
      showAlert(
        "Invalid Student ID",
        "Student ID must contain 6 to 20 letters or numbers without spaces."
      );

      return false;
    }

    const malaysiaPhonePattern = /^01\d{8,9}$/;

    if (!malaysiaPhonePattern.test(cleanPhone)) {
      showAlert(
        "Invalid Phone Number",
        "Enter a valid Malaysian phone number, for example 0123456789."
      );

      return false;
    }

    if (notes.trim().length > 200) {
      showAlert(
        "Notes Too Long",
        "Order notes cannot exceed 200 characters."
      );

      return false;
    }

    if (cartItems.length === 0) {
      showAlert(
        "Empty Cart",
        "Please add merchandise before placing an order."
      );

      return false;
    }

    return true;
  }

  async function handlePlaceOrder() {
    if (isSubmitting) {
      return;
    }

    if (!validateCheckout()) {
      return;
    }

    const currentUser = auth.currentUser;

    if (!currentUser) {
      showAlert(
        "Login Required",
        "Please log in again before placing an order."
      );

      return;
    }

    const cleanName = fullName.trim();
    const cleanStudentId = studentId.trim().toUpperCase();
    const cleanPhone = phone.replace(/\D/g, "");

    try {
      setIsSubmitting(true);

      const orderReference = doc(collection(db, "orders"));

      await runTransaction(db, async (transaction) => {
        const wanted = new Map<string, number>();
        cartItems.forEach((item) =>
          wanted.set(item.productId, (wanted.get(item.productId) ?? 0) + item.quantity)
        );

        // all reads must happen before any write
        const updates = [];
        for (const [productId, quantity] of wanted) {
          const ref = doc(db, "products", productId);
          const snap = await transaction.get(ref);
          const stock = Number(snap.data()?.stock ?? 0);
          if (stock < quantity) {
            const name = cartItems.find((i) => i.productId === productId)?.name;
            throw new Error(`Not enough stock for ${name}. Available: ${stock}`);
          }
          updates.push({ ref, stock: stock - quantity });
        }

        updates.forEach(({ ref, stock }) =>
          transaction.update(ref, { stock, updatedAt: serverTimestamp() })
        );
        transaction.set(orderReference, {
          userId: currentUser.uid,
          customerEmail: currentUser.email ?? "",
          customerName: cleanName,
          studentId: cleanStudentId,
          phone: cleanPhone,

          items: cartItems.map((item) => ({
            productId: item.productId,
            name: item.name,
            size: item.size,
            price: Number(item.price),
            quantity: Number(item.quantity),
            subtotal:
              Number(item.price) * Number(item.quantity),
          })),

          totalItems,
          totalAmount: Number(cartTotal.toFixed(2)),
          deliveryMethod,
          paymentMethod,
          notes: notes.trim(),
          status: "Pending",
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });

      clearCart();

      showAlert(
        "Order Successful",
        `Order ID: ${orderReference.id}\nTotal: RM ${cartTotal.toFixed(
          2
        )}`,
        [
          {
            text: "View My Orders",
            onPress: () => router.replace("/orders"),
          },
        ]
      );
    } catch (error: any) {
      console.log(
        "ORDER SAVE ERROR:",
        error?.code,
        error?.message
      );

      showAlert(
        "Order Failed",
        error?.message ??
          "Unable to save your order. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={
        Platform.OS === "ios" ? "padding" : undefined
      }
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>Checkout</Text>

        <Text style={styles.subtitle}>
          Complete your order information.
        </Text>

        <Text style={styles.label}>Full Name</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter your full name"
          placeholderTextColor="#6b7280"
          value={fullName}
          onChangeText={setFullName}
          autoCapitalize="words"
          maxLength={80}
          editable={!isSubmitting}
        />

        <Text style={styles.label}>Student ID</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter your student ID"
          placeholderTextColor="#6b7280"
          value={studentId}
          onChangeText={(value) =>
            setStudentId(value.replace(/\s/g, ""))
          }
          autoCapitalize="characters"
          maxLength={20}
          editable={!isSubmitting}
        />

        <Text style={styles.label}>Phone Number</Text>

        <TextInput
          style={styles.input}
          placeholder="Example: 0123456789"
          placeholderTextColor="#6b7280"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          maxLength={15}
          editable={!isSubmitting}
        />

        <Text style={styles.sectionTitle}>
          Delivery Method
        </Text>

        <View style={styles.optionContainer}>
          {["Self Pickup", "Campus Meetup"].map(
            (method) => (
              <TouchableOpacity
                key={method}
                style={[
                  styles.optionButton,
                  deliveryMethod === method &&
                    styles.selectedOption,
                ]}
                onPress={() =>
                  setDeliveryMethod(method)
                }
                disabled={isSubmitting}
              >
                <Text
                  style={[
                    styles.optionText,
                    deliveryMethod === method &&
                      styles.selectedOptionText,
                  ]}
                >
                  {method}
                </Text>
              </TouchableOpacity>
            )
          )}
        </View>

        <Text style={styles.sectionTitle}>
          Payment Method
        </Text>

        <View style={styles.optionContainer}>
          {[
            "Cash on Pickup",
            "Online Transfer",
          ].map((method) => (
            <TouchableOpacity
              key={method}
              style={[
                styles.optionButton,
                paymentMethod === method &&
                  styles.selectedOption,
              ]}
              onPress={() =>
                setPaymentMethod(method)
              }
              disabled={isSubmitting}
            >
              <Text
                style={[
                  styles.optionText,
                  paymentMethod === method &&
                    styles.selectedOptionText,
                ]}
              >
                {method}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Order Notes</Text>

        <TextInput
          style={[styles.input, styles.notesInput]}
          placeholder="Optional notes"
          placeholderTextColor="#6b7280"
          value={notes}
          onChangeText={setNotes}
          multiline
          maxLength={200}
          editable={!isSubmitting}
        />

        <Text style={styles.characterCount}>
          {notes.length}/200 characters
        </Text>

        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>
            Order Summary
          </Text>

          <Text style={styles.summaryText}>
            Total items: {totalItems}
          </Text>

          <Text style={styles.summaryText}>
            Delivery: {deliveryMethod}
          </Text>

          <Text style={styles.summaryText}>
            Payment: {paymentMethod}
          </Text>

          {notes.trim() ? (
            <Text style={styles.summaryText}>
              Notes: {notes.trim()}
            </Text>
          ) : null}

          <Text style={styles.total}>
            Total: RM {cartTotal.toFixed(2)}
          </Text>
        </View>

        <TouchableOpacity
          style={[
            styles.orderButton,
            isSubmitting && styles.disabledButton,
          ]}
          onPress={handlePlaceOrder}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator
                size="small"
                color="#ffffff"
              />

              <Text style={styles.buttonText}>
                Placing Order...
              </Text>
            </View>
          ) : (
            <Text style={styles.buttonText}>
              Place Order
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#fafafa",},

  container: {
    padding: 20,
    paddingBottom: 40,
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
  },

  title: {
    fontSize: 29,
    fontWeight: "700",
    color: "#172554",},

  subtitle: {
    marginTop: 6,
    marginBottom: 25,
    fontSize: 15,
    color: "#555555",},

  label: {
    marginBottom: 7,
    fontSize: 15,
    fontWeight: "600",
    color: "#222222",},

  input: {
    minHeight: 50,
    marginBottom: 16,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "#cccccc",
    borderRadius: 10,
    backgroundColor: "#ffffff",
    color: "#111111",},

  notesInput: {
    height: 90,
    marginBottom: 6,
    paddingTop: 14,
    textAlignVertical: "top",},

  characterCount: {
    marginBottom: 18,
    fontSize: 12,
    textAlign: "right",
    color: "#6b7280",},

  sectionTitle: {
    marginTop: 5,
    marginBottom: 12,
    fontSize: 18,
    fontWeight: "700",
    color: "#222222",},

  optionContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 20,},

  optionButton: {
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: "#172554",
    borderRadius: 10,
    backgroundColor: "#ffffff",},

  selectedOption: {
    backgroundColor: "#172554",},

  optionText: {
    color: "#172554",
    fontWeight: "600",},

  selectedOptionText: {
    color: "#ffffff",},

  summaryCard: {
    marginTop: 5,
    padding: 18,
    borderRadius: 10,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },

  summaryTitle: {
    marginBottom: 12,
    fontSize: 20,
    fontWeight: "700",
    color: "#172554",},

  summaryText: {
    marginBottom: 7,
    fontSize: 15,
    color: "#444444",},

  total: {
    marginTop: 12,
    fontSize: 23,
    fontWeight: "700",
    color: "#172554",},

  orderButton: {
    marginTop: 20,
    minHeight: 54,
    justifyContent: "center",
    padding: 16,
    borderRadius: 10,
    backgroundColor: "#172554",},

  disabledButton: {
    backgroundColor: "#64748b",},

  loadingRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,},

  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",},
});