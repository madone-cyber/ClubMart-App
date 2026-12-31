import { Ionicons } from "@expo/vector-icons";
import { showAlert } from "../lib/alert";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";

import { doc, getDoc } from "firebase/firestore";

import { useCart } from "../context/CartContext";
import { db } from "../firebase/firebaseConfig";

type Product = {
  id: string;
  name: string;
  club: string;
  category: string;
  description: string;
  price: number;
  stock: number;
  image: string;
  sizes?: string[];
};

export default function ProductDetailsScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();

  const [product, setProduct] = useState<Product | null>(null);
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  const { addToCart, cartItems } = useCart();
  const wide = useWindowDimensions().width >= 800;

  useEffect(() => {
    async function loadProduct() {
      if (!id) {
        setLoading(false);
        return;
      }

      try {
        const productDocument = await getDoc(
          doc(db, "products", id)
        );

        if (!productDocument.exists()) {
          setProduct(null);
          return;
        }

        const productData = productDocument.data();

        const loadedProduct: Product = {
          id: productDocument.id,
          name: productData.name ?? "",
          club: productData.club ?? "",
          category: productData.category ?? "",
          description: productData.description ?? "",
          price: Number(productData.price ?? 0),
          stock: Number(productData.stock ?? 0),
          image: productData.image ?? "",
          sizes: productData.sizes ?? [],
        };

        setProduct(loadedProduct);

        if (
          loadedProduct.sizes &&
          loadedProduct.sizes.length > 0
        ) {
          setSelectedSize(loadedProduct.sizes[0]);
        } else if (
          loadedProduct.category
            .toLowerCase()
            .includes("shirt")
        ) {
          setSelectedSize("S");
        } else if (loadedProduct.category === "Shoes") {
          setSelectedSize("38");
        } else {
          setSelectedSize("Standard");
        }
      } catch (error) {
        console.log("PRODUCT DETAILS ERROR:", error);

        showAlert(
          "Database Error",
          "Unable to retrieve the product details."
        );
      } finally {
        setLoading(false);
      }
    }

    loadProduct();
  }, [id]);

  function getAvailableSizes() {
    if (!product) {
      return [];
    }

    if (product.sizes && product.sizes.length > 0) {
      return product.sizes;
    }

    if (
      product.category.toLowerCase().includes("shirt")
    ) {
      return ["S", "M", "L", "XL", "XXL"];
    }

    if (product.category === "Shoes") {
      return ["38", "39", "40", "41", "42", "43", "44", "45"];
    }

    return ["Standard"];
  }

  function getProductImage() {
    if (product?.image?.startsWith("http")) {
      return {
        uri: product.image,
      };
    }

    return require("../assets/images/tshirt.png");
  }

  function increaseQuantity() {
    if (!product) {
      return;
    }

    if (quantity < product.stock) {
      setQuantity((currentQuantity) => currentQuantity + 1);
    } else {
      showAlert(
        "Stock Limit",
        "You cannot select more than the available stock."
      );
    }
  }

  function decreaseQuantity() {
    if (quantity > 1) {
      setQuantity((currentQuantity) => currentQuantity - 1);
    }
  }

  function handleAddToCart() {
    if (!product) {
      return;
    }

    if (product.stock <= 0) {
      showAlert(
        "Out of Stock",
        "This product is currently unavailable."
      );
      return;
    }

    const inCart = cartItems
      .filter((item) => item.productId === product.id)
      .reduce((sum, item) => sum + item.quantity, 0);
    if (inCart + quantity > product.stock) {
      showAlert("Stock Limit", `Only ${product.stock} available, and ${inCart} already in your cart.`);
      return;
    }

    addToCart({
      stock: product.stock,
      productId: product.id,
      name: product.name,
      size: selectedSize,
      price: product.price,
      quantity,
    });

    showAlert(
      "Added to Cart",
      `${product.name} has been added to your cart.`,
      [
        {
          text: "Continue Shopping",
          onPress: () => router.back(),
        },
        {
          text: "View Cart",
          onPress: () => router.push("/cart"),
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
          Loading product details...
        </Text>
      </SafeAreaView>
    );
  }

  if (!product) {
    return (
      <SafeAreaView style={styles.screen}>
        <View style={styles.notFoundContainer}>
          <Text style={styles.notFoundTitle}>
            Product Not Found
          </Text>

          <Text style={styles.notFoundText}>
            This product may have been removed.
          </Text>

          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Text style={styles.buttonText}>
              Back to Merchandise
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const availableSizes = getAvailableSizes();

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={[styles.container, { maxWidth: wide ? 1000 : 480 }]}>
        <View style={wide ? { flexDirection: "row", gap: 32, alignItems: "flex-start" } : undefined}>
        <View style={wide ? { flex: 1 } : undefined}>
          <Image
            source={getProductImage()}
            style={[styles.productImage, { width: "100%", height: undefined, aspectRatio: 1 }]}
          />
        </View>
        <View style={wide ? { flex: 1 } : undefined}>

        <Text style={styles.productName}>
          {product.name}
        </Text>

        <Text style={styles.clubName}>
          {product.club}
        </Text>

        <Text style={styles.category}>
          Category: {product.category}
        </Text>

        <Text style={styles.description}>
          {product.description}
        </Text>

        <Text style={styles.price}>
          RM {product.price.toFixed(2)}
        </Text>

        <Text
          style={[
            styles.stock,
            product.stock <= 5 && styles.lowStock,
          ]}
        >
          {product.stock > 0
            ? `Available stock: ${product.stock}`
            : "Out of stock"}
        </Text>

        <Text style={styles.sectionTitle}>
          Select Size
        </Text>

        <View style={styles.sizeContainer}>
          {availableSizes.map((size) => (
            <TouchableOpacity
              key={size}
              style={[
                styles.sizeButton,
                selectedSize === size &&
                  styles.selectedSizeButton,
              ]}
              onPress={() => setSelectedSize(size)}
            >
              <Text
                style={[
                  styles.sizeText,
                  selectedSize === size &&
                    styles.selectedSizeText,
                ]}
              >
                {size}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionTitle}>
          Quantity
        </Text>

        <View style={styles.quantityContainer}>
          <TouchableOpacity
            style={styles.quantityButton}
            onPress={decreaseQuantity}
          >
            <Text style={styles.quantityButtonText}>
              −
            </Text>
          </TouchableOpacity>

          <Text style={styles.quantityText}>
            {quantity}
          </Text>

          <TouchableOpacity
            style={styles.quantityButton}
            onPress={increaseQuantity}
          >
            <Text style={styles.quantityButtonText}>
              +
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>
              Unit price
            </Text>

            <Text style={styles.summaryValue}>
              RM {product.price.toFixed(2)}
            </Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>
              Quantity
            </Text>

            <Text style={styles.summaryValue}>
              {quantity}
            </Text>
          </View>

          <Text style={styles.subtotal}>
            Subtotal: RM{" "}
            {(product.price * quantity).toFixed(2)}
          </Text>
        </View>

        <TouchableOpacity
          style={[
            styles.addButton,
            product.stock <= 0 && styles.disabledButton,
          ]}
          onPress={handleAddToCart}
          disabled={product.stock <= 0}
        >
          <Text style={styles.buttonText}>
<Ionicons name="cart-outline" size={16} />{"  "}
            {product.stock > 0
              ? "Add to Cart"
              : "Out of Stock"}
          </Text>
        </TouchableOpacity>
        </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#fafafa",},

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fafafa",},

  loadingText: {
    marginTop: 12,
    fontSize: 15,
    color: "#555555",},

  container: {
    padding: 20,
    paddingBottom: 40,
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
  },

  productImage: {
    width: "100%",
    height: 250,
    borderRadius: 10,
    resizeMode: "contain",
    backgroundColor: "#ffffff",},

  productName: {
    marginTop: 24,
    fontSize: 28,
    fontWeight: "700",
    color: "#172554",},

  clubName: {
    marginTop: 6,
    fontSize: 16,
    color: "#444444",},

  category: {
    marginTop: 7,
    fontSize: 15,
    color: "#555555",},

  description: {
    marginTop: 20,
    fontSize: 16,
    lineHeight: 24,
    color: "#333333",},

  price: {
    marginTop: 20,
    fontSize: 26,
    fontWeight: "700",
    color: "#111111",},

  stock: {
    marginTop: 7,
    fontSize: 15,
    color: "#15803d",},

  lowStock: {
    color: "#b91c1c",
    fontWeight: "700",},

  sectionTitle: {
    marginTop: 26,
    marginBottom: 12,
    fontSize: 18,
    fontWeight: "700",
    color: "#222222",},

  sizeContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,},

  sizeButton: {
    minWidth: 52,
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "#9ca3af",
    borderRadius: 10,
    backgroundColor: "#ffffff",},

  selectedSizeButton: {
    borderColor: "#172554",
    backgroundColor: "#172554",},

  sizeText: {
    textAlign: "center",
    color: "#172554",},

  selectedSizeText: {
    color: "#ffffff",
    fontWeight: "700",},

  quantityContainer: {
    flexDirection: "row",
    alignItems: "center",},

  quantityButton: {
    width: 46,
    height: 46,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
    backgroundColor: "#dbeafe",},

  quantityButtonText: {
    fontSize: 25,
    fontWeight: "700",
    color: "#172554",},

  quantityText: {
    minWidth: 70,
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",},

  summaryCard: {
    marginTop: 28,
    padding: 18,
    borderRadius: 10,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },

  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,},

  summaryLabel: {
    fontSize: 15,
    color: "#555555",},

  summaryValue: {
    fontSize: 15,
    fontWeight: "600",
    color: "#222222",},

  subtotal: {
    marginTop: 8,
    fontSize: 21,
    fontWeight: "700",
    color: "#172554",},

  addButton: {
    marginTop: 20,
    padding: 16,
    borderRadius: 10,
    backgroundColor: "#172554",},

  disabledButton: {
    backgroundColor: "#9ca3af",},

  backButton: {
    marginTop: 20,
    padding: 15,
    borderRadius: 10,
    backgroundColor: "#172554",},

  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",},

  notFoundContainer: {
    flex: 1,
    justifyContent: "center",
    padding: 24,},

  notFoundTitle: {
    fontSize: 26,
    fontWeight: "700",
    textAlign: "center",
    color: "#172554",},

  notFoundText: {
    marginTop: 10,
    fontSize: 15,
    textAlign: "center",
    color: "#555555",},
});