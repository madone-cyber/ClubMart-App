import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";

import {
  collection,
  onSnapshot,
  orderBy,
  query,
} from "firebase/firestore";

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

const categories = [
  "All",
  "Shirt",
  "Lanyard",
  "Bag",
  "Sticker",
];

export default function ProductsScreen() {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchText, setSearchText] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState("All");
  const [loading, setLoading] = useState(true);

  const { cartCount } = useCart();
  const { width } = useWindowDimensions();
  const columns = width >= 900 ? 4 : width >= 600 ? 3 : 2;

  useEffect(() => {
    const productsQuery = query(
      collection(db, "products"),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(
      productsQuery,
      (snapshot) => {
        const productList = snapshot.docs.map((item) => ({
          id: item.id,
          ...(item.data() as Omit<Product, "id">),
        }));

        setProducts(productList);
        setLoading(false);
      },
      (error) => {
        console.log("PRODUCT FETCH ERROR:", error);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  const filteredProducts = useMemo(() => {
    const searchValue = searchText.trim().toLowerCase();

    return products.filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(searchValue) ||
        product.club.toLowerCase().includes(searchValue);

      const matchesCategory =
        selectedCategory === "All" ||
        product.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [products, searchText, selectedCategory]);

  function getProductImage(imageValue: string) {
    if (imageValue?.startsWith("http")) {
      return { uri: imageValue };
    }

    return require("../assets/images/tshirt.png");
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#172554" />
        <Text style={styles.loadingText}>
          Loading merchandise...
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.container}
        key={columns}
        numColumns={columns}
        columnWrapperStyle={{ gap: 12 }}
        ListHeaderComponent={
          <View>
            <View style={styles.topRow}>
              <View style={styles.headingContainer}>
                <Text style={styles.title}>
                  Campus Merchandise
                </Text>

                <Text style={styles.subtitle}>
                  Browse official products from campus clubs.
                </Text>
              </View>

              <TouchableOpacity
                style={styles.cartButton}
                onPress={() => router.push("/cart")}
              >
                <Text style={styles.cartText}>
                  Cart ({cartCount})
                </Text>
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.searchInput}
              placeholder="Search merchandise..."
              placeholderTextColor="#4B5563"
              value={searchText}
              onChangeText={setSearchText}
              autoCapitalize="none"
            />

            <FlatList
              horizontal
              data={categories}
              keyExtractor={(item) => item}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoryList}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.categoryButton,
                    selectedCategory === item &&
                      styles.selectedCategoryButton,
                  ]}
                  onPress={() =>
                    setSelectedCategory(item)
                  }
                >
                  <Text
                    style={[
                      styles.categoryButtonText,
                      selectedCategory === item &&
                        styles.selectedCategoryText,
                    ]}
                  >
                    {item}
                  </Text>
                </TouchableOpacity>
              )}
            />

            <Text style={styles.resultText}>
              {filteredProducts.length} product
              {filteredProducts.length === 1 ? "" : "s"} found
            </Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>
              No merchandise found
            </Text>

            <Text style={styles.emptyText}>
              Try another product name or category.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={[styles.card, { maxWidth: (Math.min(width, 1040) - 36 - 12 * (columns - 1)) / columns }]}>
            <Image
              source={getProductImage(item.image)}
              style={styles.productImage}
            />

            <View style={styles.productInfo}>
              <Text style={styles.productName}>
                {item.name}
              </Text>

              <Text style={styles.clubName}>
                {item.club}
              </Text>

              <Text style={styles.category}>
                Category: {item.category}
              </Text>

              <Text style={styles.price}>
                RM {Number(item.price).toFixed(2)}
              </Text>

              <Text style={styles.stock}>
                Stock: {item.stock}
              </Text>

              <TouchableOpacity
                style={styles.detailsButton}
                onPress={() =>
                  router.push({
                    pathname: "/product-details",
                    params: { id: item.id },
                  })
                }
              >
                <Text style={styles.buttonText}>
<Ionicons name="eye-outline" size={16} />{"  "}
                  View Details
                </Text>
              </TouchableOpacity>
            </View>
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

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fafafa",},

  loadingText: {
    marginTop: 12,
    color: "#555555",},

  container: {
    padding: 18,
    paddingBottom: 40,
    width: "100%",
    maxWidth: 1040,
    alignSelf: "center",
  },

  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 18,},

  headingContainer: {
    flex: 1,
    marginRight: 12,},

  title: {
    fontSize: 27,
    fontWeight: "700",
    color: "#172554",},

  subtitle: {
    marginTop: 6,
    fontSize: 14,
    color: "#555555",},

  cartButton: {
    paddingVertical: 10,
    paddingHorizontal: 13,
    borderRadius: 10,
    backgroundColor: "#172554",},

  cartText: {
    color: "#ffffff",
    fontWeight: "700",},

  searchInput: {
    height: 50,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 10,
    backgroundColor: "#ffffff",
    color: "#111111",},

  categoryList: {
    paddingVertical: 16,},

  categoryButton: {
    marginRight: 9,
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: "#172554",
    borderRadius: 10,
    backgroundColor: "#ffffff",},

  selectedCategoryButton: {
    backgroundColor: "#172554",},

  categoryButtonText: {
    color: "#172554",
    fontWeight: "600",},

  selectedCategoryText: {
    color: "#ffffff",},

  resultText: {
    marginBottom: 14,
    fontSize: 14,
    color: "#555555",},

  card: {
    flex: 1,
    marginBottom: 16,
    borderRadius: 10,
    backgroundColor: "#ffffff",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },

  productImage: {
    width: "100%",
    aspectRatio: 1,
    resizeMode: "contain",
    backgroundColor: "#ffffff",},

  productInfo: {
    padding: 17,},

  productName: {
    fontSize: 20,
    fontWeight: "700",
    color: "#172554",},

  clubName: {
    marginTop: 5,
    fontSize: 15,
    color: "#444444",},

  category: {
    marginTop: 9,
    fontSize: 14,
    color: "#555555",},

  price: {
    marginTop: 8,
    fontSize: 20,
    fontWeight: "700",
    color: "#111111",},

  stock: {
    marginTop: 4,
    fontSize: 14,
    color: "#555555",},

  detailsButton: {
    marginTop: 15,
    padding: 13,
    borderRadius: 10,
    backgroundColor: "#172554",},

  buttonText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "700",
    textAlign: "center",},

  emptyContainer: {
    paddingVertical: 60,
    alignItems: "center",},

  emptyTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#172554",},

  emptyText: {
    marginTop: 8,
    fontSize: 15,
    color: "#555555",},
});