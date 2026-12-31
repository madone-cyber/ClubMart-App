import { Ionicons } from "@expo/vector-icons";
import { showAlert } from "../lib/alert";
import { router } from "expo-router";
import {
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { useCart } from "../context/CartContext";

export default function CartScreen() {
  const {
    cartItems,
    removeFromCart,
    updateQuantity,
    clearCart,
    cartTotal,
  } = useCart();

  function handleClearCart() {
    showAlert(
      "Clear Cart",
      "Are you sure you want to remove all items?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Clear",
          style: "destructive",
          onPress: clearCart,
        },
      ]
    );
  }

  if (cartItems.length === 0) {
    return (
      <SafeAreaView style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>
          Your cart is empty
        </Text>

        <Text style={styles.emptyText}>
          Add merchandise before checking out.
        </Text>

        <TouchableOpacity
          style={styles.browseButton}
          onPress={() => router.push("/products")}
        >
          <Text style={styles.buttonText}>
<Ionicons name="search-outline" size={16} />{"  "}
            Browse Merchandise
          </Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <FlatList
        data={cartItems}
        keyExtractor={(item) =>
          `${item.productId}-${item.size}`
        }
        contentContainerStyle={styles.container}
        ListHeaderComponent={
          <Text style={styles.title}>
            Your Shopping Cart
          </Text>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.productName}>
              {item.name}
            </Text>

            <Text style={styles.info}>
              Size: {item.size}
            </Text>

            <Text style={styles.info}>
              Unit price: RM {item.price.toFixed(2)}
            </Text>

            <View style={styles.quantityRow}>
              <TouchableOpacity
                style={styles.quantityButton}
                onPress={() =>
                  updateQuantity(
                    item.productId,
                    item.size,
                    item.quantity - 1
                  )
                }
              >
                <Text style={styles.quantityButtonText}>
                  −
                </Text>
              </TouchableOpacity>

              <Text style={styles.quantityText}>
                {item.quantity}
              </Text>

              <TouchableOpacity
                style={styles.quantityButton}
                onPress={() =>
                  updateQuantity(
                    item.productId,
                    item.size,
                    item.quantity + 1
                  )
                }
              >
                <Text style={styles.quantityButtonText}>
                  +
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.subtotal}>
              Subtotal: RM{" "}
              {(item.price * item.quantity).toFixed(2)}
            </Text>

            <TouchableOpacity
              style={styles.removeButton}
              onPress={() =>
                removeFromCart(
                  item.productId,
                  item.size
                )
              }
            >
              <Text style={styles.removeText}>
<Ionicons name="trash-outline" size={16} />{"  "}
                Remove Item
              </Text>
            </TouchableOpacity>
          </View>
        )}
        ListFooterComponent={
          <View style={styles.footer}>
            <Text style={styles.total}>
              Total: RM {cartTotal.toFixed(2)}
            </Text>

            <TouchableOpacity
              style={styles.checkoutButton}
              onPress={ () => router.push ("/checkout")}
            >
              <Text style={styles.buttonText}>
<Ionicons name="card-outline" size={16} />{"  "}
                Proceed to Checkout
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.clearButton}
              onPress={handleClearCart}
            >
              <Text style={styles.clearText}>
                Clear Cart
              </Text>
            </TouchableOpacity>
          </View>
        }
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

  title: {
    marginBottom: 18,
    fontSize: 28,
    fontWeight: "700",
    color: "#172554",},

  card: {
    marginBottom: 15,
    padding: 18,
    borderRadius: 10,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },

  productName: {
    fontSize: 19,
    fontWeight: "700",
    color: "#172554",},

  info: {
    marginTop: 6,
    fontSize: 15,
    color: "#555555",},

  quantityRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 18,},

  quantityButton: {
    width: 42,
    height: 42,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
    backgroundColor: "#dbeafe",},

  quantityButtonText: {
    fontSize: 22,
    fontWeight: "700",
    color: "#172554",},

  quantityText: {
    minWidth: 65,
    fontSize: 20,
    fontWeight: "700",
    textAlign: "center",},

  subtotal: {
    marginTop: 16,
    fontSize: 17,
    fontWeight: "700",},

  removeButton: {
    marginTop: 15,},

  removeText: {
    color: "#b91c1c",
    fontWeight: "700",},

  footer: {
    paddingTop: 10,},

  total: {
    marginBottom: 18,
    fontSize: 24,
    fontWeight: "700",
    color: "#172554",},

  checkoutButton: {
    padding: 16,
    borderRadius: 10,
    backgroundColor: "#172554",},

  clearButton: {
    marginTop: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: "#b91c1c",
    borderRadius: 10,},

  clearText: {
    color: "#b91c1c",
    fontWeight: "700",
    textAlign: "center",},

  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",},

  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#fafafa",},

  emptyTitle: {
    fontSize: 27,
    fontWeight: "700",
    textAlign: "center",
    color: "#172554",},

  emptyText: {
    marginTop: 10,
    fontSize: 16,
    textAlign: "center",
    color: "#555555",},

  browseButton: {
    marginTop: 25,
    padding: 15,
    borderRadius: 10,
    backgroundColor: "#172554",},
});