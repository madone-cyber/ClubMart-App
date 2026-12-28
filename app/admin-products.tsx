import { showAlert } from "../lib/alert";
import { useEffect, useMemo, useState } from "react";

import {
  ActivityIndicator,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import * as ImagePicker from "expo-image-picker";

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";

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
};

const categories = [
  "Shirt",
  "Lanyard",
  "Bag",
  "Sticker",
];

const CLOUDINARY_CLOUD_NAME = "gqvbtkfn";
const CLOUDINARY_UPLOAD_PRESET = "ClubMart_upload";

export default function AdminProductsScreen() {
  const [products, setProducts] = useState<Product[]>([]);

  const [name, setName] = useState("");
  const [club, setClub] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [image, setImage] = useState("");
  const [selectedImageUri, setSelectedImageUri] =
    useState<string | null>(null);
  const [selectedImageName, setSelectedImageName] =
    useState("product-image.jpg");
  const [selectedImageType, setSelectedImageType] =
    useState("image/jpeg");

  const [editingId, setEditingId] =
    useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] =
    useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "products"),
      (snapshot) => {
        const productList = snapshot.docs.map(
          (item) => ({
            id: item.id,
            ...(item.data() as Omit<Product, "id">),
          })
        );

        setProducts(productList);
      },
      (error) => {
        console.log("PRODUCT LIST ERROR:", error);

        showAlert(
          "Database Error",
          "Unable to retrieve products."
        );
      }
    );

    return unsubscribe;
  }, []);

  const sortedProducts = useMemo(() => {
    return [...products].sort((first, second) =>
      first.name.localeCompare(second.name)
    );
  }, [products]);

  const previewImage = selectedImageUri || image;

  function clearForm() {
    setName("");
    setClub("");
    setCategory("");
    setDescription("");
    setPrice("");
    setStock("");
    setImage("");
    setSelectedImageUri(null);
    setSelectedImageName("product-image.jpg");
    setSelectedImageType("image/jpeg");
    setEditingId(null);
  }

  function formatWords(value: string) {
    return value
      .trim()
      .replace(/\s+/g, " ")
      .replace(/\b\w/g, (letter) =>
        letter.toUpperCase()
      );
  }

  function validateForm() {
    const cleanName = name.trim();
    const cleanClub = club.trim();
    const cleanDescription = description.trim();

    if (
      !cleanName ||
      !cleanClub ||
      !category ||
      !price.trim() ||
      !stock.trim()
    ) {
      showAlert(
        "Incomplete Information",
        "Please complete all required fields."
      );

      return false;
    }

    if (cleanName.length < 3) {
      showAlert(
        "Invalid Product Name",
        "Product name must contain at least 3 characters."
      );

      return false;
    }

    if (cleanName.length > 60) {
      showAlert(
        "Product Name Too Long",
        "Product name cannot exceed 60 characters."
      );

      return false;
    }

    if (cleanClub.length < 2) {
      showAlert(
        "Invalid Club Name",
        "Club name must contain at least 2 characters."
      );

      return false;
    }

    if (cleanClub.length > 60) {
      showAlert(
        "Club Name Too Long",
        "Club name cannot exceed 60 characters."
      );

      return false;
    }

    if (!categories.includes(category)) {
      showAlert(
        "Invalid Category",
        "Please select a valid product category."
      );

      return false;
    }


    if (cleanDescription.length > 0 && cleanDescription.length > 300) {
      showAlert(
        "Description Too Long",
        "Description cannot exceed 300 characters."
      );

      return false;
    }

    const numericPrice = Number(price);

    if (
      Number.isNaN(numericPrice) ||
      numericPrice <= 0
    ) {
      showAlert(
        "Invalid Price",
        "Price must be greater than RM 0."
      );

      return false;
    }

    if (numericPrice > 100000) {
      showAlert(
        "Invalid Price",
        "The entered price is too high."
      );

      return false;
    }

    const numericStock = Number(stock);

    if (
      Number.isNaN(numericStock) ||
      numericStock < 0
    ) {
      showAlert(
        "Invalid Stock",
        "Stock cannot be negative."
      );

      return false;
    }

    if (!Number.isInteger(numericStock)) {
      showAlert(
        "Invalid Stock",
        "Stock must be a whole number."
      );

      return false;
    }

    if (numericStock > 100000) {
      showAlert(
        "Invalid Stock",
        "The entered stock quantity is too high."
      );

      return false;
    }

    const duplicateProduct = products.find(
      (product) =>
        product.id !== editingId &&
        product.name.trim().toLowerCase() ===
          cleanName.toLowerCase() &&
        product.club.trim().toLowerCase() ===
          cleanClub.toLowerCase()
    );

    if (duplicateProduct) {
      showAlert(
        "Duplicate Product",
        "A product with the same name and club already exists."
      );

      return false;
    }

    return true;
  }

  async function pickProductImage() {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        showAlert(
          "Permission Required",
          "Please allow ClubMart to access your photos."
        );
        return;
      }

      const result =
        await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.8,
        });

      if (result.canceled || !result.assets?.length) {
        return;
      }

      const selectedAsset = result.assets[0];

      setSelectedImageUri(selectedAsset.uri);
      setSelectedImageName(
        selectedAsset.fileName ||
          `clubmart-${Date.now()}.jpg`
      );
      setSelectedImageType(
        selectedAsset.mimeType || "image/jpeg"
      );
    } catch (error) {
      console.log("IMAGE PICKER ERROR:", error);

      showAlert(
        "Image Selection Failed",
        "Unable to open or select an image."
      );
    }
  }

  async function uploadImageToCloudinary(
    localUri: string
  ) {
    const formData = new FormData();

    if (Platform.OS === "web") {
      const blob = await (await fetch(localUri)).blob();
      formData.append("file", blob, selectedImageName);
    } else {
      formData.append("file", {
        uri: localUri,
        name: selectedImageName,
        type: selectedImageType,
      } as any);
    }

    formData.append(
      "upload_preset",
      CLOUDINARY_UPLOAD_PRESET
    );

    formData.append("folder", "clubmart/products");

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
      {
        method: "POST",
        body: formData,
      }
    );

    const result = await response.json();

    if (!response.ok || !result.secure_url) {
      console.log("CLOUDINARY ERROR:", result);

      throw new Error(
        result?.error?.message ||
          "Unable to upload the product image."
      );
    }

    return result.secure_url as string;
  }

  async function handleSaveProduct() {
    if (loading) {
      return;
    }

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);

      let finalImageUrl = image.trim();

      if (selectedImageUri) {
        finalImageUrl = await uploadImageToCloudinary(
          selectedImageUri
        );
      }

      const productData = {
        name: formatWords(name),
        club: formatWords(club),
        category,
        description: description
          .trim()
          .replace(/\s+/g, " "),
        price: Number(Number(price).toFixed(2)),
        stock: Number(stock),
        image: finalImageUrl,
        updatedAt: serverTimestamp(),
      };

      if (editingId) {
        await updateDoc(
          doc(db, "products", editingId),
          productData
        );

        showAlert(
          "Product Updated",
          "The product has been updated successfully."
        );
      } else {
        await addDoc(collection(db, "products"), {
          ...productData,
          createdAt: serverTimestamp(),
        });

        showAlert(
          "Product Added",
          "The product has been added successfully."
        );
      }

      clearForm();
    } catch (error: any) {
      console.log(
        "SAVE PRODUCT ERROR:",
        error?.code,
        error?.message
      );

      showAlert(
        "Operation Failed",
        error?.message ??
          "Unable to save the product."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleEditProduct(product: Product) {
    setEditingId(product.id);
    setName(product.name ?? "");
    setClub(product.club ?? "");
    setCategory(product.category ?? "");
    setDescription(product.description ?? "");
    setPrice(String(product.price ?? ""));
    setStock(String(product.stock ?? ""));
    setImage(product.image ?? "");
    setSelectedImageUri(null);
  }

  function removeSelectedImage() {
    setSelectedImageUri(null);
    setImage("");
    setSelectedImageName("product-image.jpg");
    setSelectedImageType("image/jpeg");
  }

  function handleDeleteProduct(product: Product) {
    showAlert(
      "Delete Product",
      `Are you sure you want to delete "${product.name}"?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              setDeletingId(product.id);

              await deleteDoc(
                doc(db, "products", product.id)
              );

              if (editingId === product.id) {
                clearForm();
              }

              showAlert(
                "Product Deleted",
                "The product has been deleted successfully."
              );
            } catch (error) {
              console.log(
                "DELETE PRODUCT ERROR:",
                error
              );

              showAlert(
                "Delete Failed",
                "Unable to delete the product."
              );
            } finally {
              setDeletingId(null);
            }
          },
        },
      ]
    );
  }

  function getStockMessage(stockValue: number) {
    if (stockValue === 0) {
      return {
        text: "Out of Stock",
        style: styles.outOfStockText,
      };
    }

    if (stockValue <= 5) {
      return {
        text: "Low Stock",
        style: styles.lowStockText,
      };
    }

    return {
      text: "Available",
      style: styles.availableText,
    };
  }

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView
        style={styles.screen}
        behavior={
          Platform.OS === "ios"
            ? "padding"
            : undefined
        }
      >
        <FlatList
          data={sortedProducts}
          keyExtractor={(item) => item.id}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.container}
          ListHeaderComponent={
            <View>
              <Text style={styles.title}>
                Manage Products
              </Text>

              <Text style={styles.subtitle}>
                Add, update and delete ClubMart
                merchandise.
              </Text>

              <View style={styles.formCard}>
                <Text style={styles.formTitle}>
                  {editingId
                    ? "Update Product"
                    : "Add New Product"}
                </Text>

                <Text style={styles.label}>
                  Product Name *
                </Text>

                <TextInput
                  style={styles.input}
                  placeholder="Example: ClubMart Shirt"
                  placeholderTextColor="#6b7280"
                  value={name}
                  onChangeText={setName}
                  autoCapitalize="words"
                  maxLength={60}
                  editable={!loading}
                />

                <Text style={styles.characterCount}>
                  {name.length}/60
                </Text>

                <Text style={styles.label}>
                  Club Name *
                </Text>

                <TextInput
                  style={styles.input}
                  placeholder="Example: Computer Science Club"
                  placeholderTextColor="#6b7280"
                  value={club}
                  onChangeText={setClub}
                  autoCapitalize="words"
                  maxLength={60}
                  editable={!loading}
                />

                <Text style={styles.characterCount}>
                  {club.length}/60
                </Text>

                <Text style={styles.label}>
                  Category *
                </Text>

                <View style={styles.categoryContainer}>
                  {categories.map((item) => (
                    <TouchableOpacity
                      key={item}
                      style={[
                        styles.categoryButton,
                        category === item &&
                          styles.selectedCategoryButton,
                      ]}
                      onPress={() =>
                        setCategory(item)
                      }
                      disabled={loading}
                    >
                      <Text
                        style={[
                          styles.categoryText,
                          category === item &&
                            styles.selectedCategoryText,
                        ]}
                      >
                        {item}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.label}>
                  Description (Optional)
                </Text>

                <TextInput
                  style={[
                    styles.input,
                    styles.descriptionInput,
                  ]}
                  placeholder="Describe the product (optional)"
                  placeholderTextColor="#6b7280"
                  value={description}
                  onChangeText={setDescription}
                  multiline
                  maxLength={300}
                  editable={!loading}
                />

                <Text style={styles.characterCount}>
                  {description.length}/300
                </Text>

                <Text style={styles.label}>
                  Price (RM) *
                </Text>

                <TextInput
                  style={styles.input}
                  placeholder="Example: 25.00"
                  placeholderTextColor="#6b7280"
                  value={price}
                  onChangeText={(value) =>
                    setPrice(
                      value.replace(/[^0-9.]/g, "")
                    )
                  }
                  keyboardType="decimal-pad"
                  maxLength={10}
                  editable={!loading}
                />

                <Text style={styles.label}>
                  Stock Quantity *
                </Text>

                <TextInput
                  style={styles.input}
                  placeholder="Example: 20"
                  placeholderTextColor="#6b7280"
                  value={stock}
                  onChangeText={(value) =>
                    setStock(
                      value.replace(/[^0-9]/g, "")
                    )
                  }
                  keyboardType="number-pad"
                  maxLength={6}
                  editable={!loading}
                />

                <Text style={styles.label}>
                  Product Image
                </Text>

                <TouchableOpacity
                  style={styles.imagePickerButton}
                  onPress={pickProductImage}
                  disabled={loading}
                >
                  <Text
                    style={styles.imagePickerButtonText}
                  >
                    {previewImage
                      ? "Choose Another Image"
                      : "Select Image From Gallery"}
                  </Text>
                </TouchableOpacity>

                {previewImage ? (
                  <View
                    style={styles.imagePreviewContainer}
                  >
                    <Image
                      source={{ uri: previewImage }}
                      style={styles.imagePreview}
                      resizeMode="cover"
                    />

                    <TouchableOpacity
                      style={styles.removeImageButton}
                      onPress={removeSelectedImage}
                      disabled={loading}
                    >
                      <Text
                        style={styles.removeImageText}
                      >
                        Remove Image
                      </Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <Text style={styles.optionalText}>
                    Optional. Leave empty to use the
                    default product image.
                  </Text>
                )}

                <TouchableOpacity
                  style={[
                    styles.saveButton,
                    loading &&
                      styles.disabledButton,
                  ]}
                  onPress={handleSaveProduct}
                  disabled={loading}
                >
                  {loading ? (
                    <View style={styles.loadingRow}>
                      <ActivityIndicator
                        size="small"
                        color="#ffffff"
                      />

                      <Text style={styles.buttonText}>
                        Uploading and Saving...
                      </Text>
                    </View>
                  ) : (
                    <Text style={styles.buttonText}>
                      {editingId
                        ? "Update Product"
                        : "Add Product"}
                    </Text>
                  )}
                </TouchableOpacity>

                {editingId ? (
                  <TouchableOpacity
                    style={styles.cancelButton}
                    onPress={clearForm}
                    disabled={loading}
                  >
                    <Text style={styles.cancelText}>
                      Cancel Editing
                    </Text>
                  </TouchableOpacity>
                ) : null}
              </View>

              <Text style={styles.sectionTitle}>
                Product List ({products.length})
              </Text>
            </View>
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyTitle}>
                No Products
              </Text>

              <Text style={styles.emptyText}>
                Add your first merchandise using
                the form above.
              </Text>
            </View>
          }
          renderItem={({ item }) => {
            const stockMessage = getStockMessage(
              Number(item.stock)
            );

            const isDeleting =
              deletingId === item.id;

            return (
              <View style={styles.productCard}>
                {item.image ? (
                  <Image
                    source={{ uri: item.image }}
                    style={styles.productImage}
                    resizeMode="cover"
                  />
                ) : null}

                <View style={styles.productHeader}>
                  <View style={styles.productTitleArea}>
                    <Text style={styles.productName}>
                      {item.name}
                    </Text>

                    <Text style={styles.clubName}>
                      {item.club}
                    </Text>
                  </View>

                  <View style={styles.categoryBadge}>
                    <Text
                      style={styles.categoryBadgeText}
                    >
                      {item.category}
                    </Text>
                  </View>
                </View>

                <Text style={styles.productInfo}>
                  Price: RM{" "}
                  {Number(item.price).toFixed(2)}
                </Text>

                <Text style={styles.productInfo}>
                  Stock: {Number(item.stock)}
                </Text>

                <Text style={stockMessage.style}>
                  {stockMessage.text}
                </Text>

                <Text style={styles.description}>
                  {item.description}
                </Text>

                <View style={styles.actionRow}>
                  <TouchableOpacity
                    style={styles.editButton}
                    onPress={() =>
                      handleEditProduct(item)
                    }
                    disabled={isDeleting || loading}
                  >
                    <Text style={styles.buttonText}>
                      Edit
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.deleteButton,
                      isDeleting &&
                        styles.disabledButton,
                    ]}
                    onPress={() =>
                      handleDeleteProduct(item)
                    }
                    disabled={isDeleting || loading}
                  >
                    {isDeleting ? (
                      <ActivityIndicator
                        size="small"
                        color="#ffffff"
                      />
                    ) : (
                      <Text style={styles.buttonText}>
                        Delete
                      </Text>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            );
          }}
        />
      </KeyboardAvoidingView>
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

  title: {
    fontSize: 29,
    fontWeight: "bold",
    color: "#172554",
  },

  subtitle: {
    marginTop: 6,
    marginBottom: 20,
    fontSize: 15,
    color: "#555555",
  },

  formCard: {
    padding: 18,
    borderRadius: 14,
    backgroundColor: "#ffffff",
  },

  formTitle: {
    marginBottom: 18,
    fontSize: 20,
    fontWeight: "bold",
    color: "#172554",
  },

  label: {
    marginBottom: 7,
    fontSize: 14,
    fontWeight: "600",
    color: "#222222",
  },

  input: {
    minHeight: 50,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 9,
    backgroundColor: "#ffffff",
    color: "#111111",
  },

  descriptionInput: {
    height: 100,
    paddingTop: 14,
    textAlignVertical: "top",
  },

  characterCount: {
    marginTop: 5,
    marginBottom: 14,
    fontSize: 12,
    textAlign: "right",
    color: "#6b7280",
  },

  optionalText: {
    marginTop: 6,
    marginBottom: 16,
    fontSize: 12,
    color: "#6b7280",
  },

  categoryContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 9,
    marginBottom: 16,
  },

  categoryButton: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "#172554",
    borderRadius: 20,
    backgroundColor: "#ffffff",
  },

  selectedCategoryButton: {
    backgroundColor: "#172554",
  },

  categoryText: {
    color: "#172554",
    fontWeight: "600",
  },

  selectedCategoryText: {
    color: "#ffffff",
  },

  imagePickerButton: {
    minHeight: 50,
    justifyContent: "center",
    alignItems: "center",
    padding: 14,
    borderWidth: 1,
    borderColor: "#2563eb",
    borderRadius: 9,
    backgroundColor: "#eff6ff",
  },

  imagePickerButtonText: {
    color: "#1d4ed8",
    fontSize: 15,
    fontWeight: "bold",
    textAlign: "center",
  },

  imagePreviewContainer: {
    marginTop: 12,
    marginBottom: 16,
  },

  imagePreview: {
    width: "100%",
    height: 230,
    borderRadius: 10,
    backgroundColor: "#e5e7eb",
  },

  removeImageButton: {
    marginTop: 9,
    padding: 11,
    borderWidth: 1,
    borderColor: "#b91c1c",
    borderRadius: 8,
  },

  removeImageText: {
    color: "#b91c1c",
    fontWeight: "bold",
    textAlign: "center",
  },

  saveButton: {
    minHeight: 52,
    justifyContent: "center",
    padding: 15,
    borderRadius: 9,
    backgroundColor: "#172554",
  },

  disabledButton: {
    opacity: 0.55,
  },

  loadingRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
  },

  cancelButton: {
    marginTop: 12,
    padding: 13,
    borderWidth: 1,
    borderColor: "#172554",
    borderRadius: 9,
  },

  cancelText: {
    color: "#172554",
    fontWeight: "bold",
    textAlign: "center",
  },

  sectionTitle: {
    marginTop: 28,
    marginBottom: 14,
    fontSize: 21,
    fontWeight: "bold",
    color: "#172554",
  },

  productCard: {
    marginBottom: 14,
    padding: 18,
    borderRadius: 12,
    backgroundColor: "#ffffff",
  },

  productImage: {
    width: "100%",
    height: 190,
    marginBottom: 15,
    borderRadius: 10,
    backgroundColor: "#e5e7eb",
  },

  productHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },

  productTitleArea: {
    flex: 1,
    marginRight: 10,
  },

  productName: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#172554",
  },

  clubName: {
    marginTop: 5,
    fontSize: 14,
    color: "#555555",
  },

  categoryBadge: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 15,
    backgroundColor: "#dbeafe",
  },

  categoryBadgeText: {
    color: "#172554",
    fontSize: 12,
    fontWeight: "bold",
  },

  productInfo: {
    marginTop: 9,
    fontSize: 15,
    color: "#333333",
  },

  availableText: {
    marginTop: 7,
    color: "#15803d",
    fontWeight: "bold",
  },

  lowStockText: {
    marginTop: 7,
    color: "#b45309",
    fontWeight: "bold",
  },

  outOfStockText: {
    marginTop: 7,
    color: "#b91c1c",
    fontWeight: "bold",
  },

  description: {
    marginTop: 12,
    fontSize: 14,
    lineHeight: 20,
    color: "#555555",
  },

  actionRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 16,
  },

  editButton: {
    flex: 1,
    minHeight: 46,
    justifyContent: "center",
    padding: 13,
    borderRadius: 8,
    backgroundColor: "#2563eb",
  },

  deleteButton: {
    flex: 1,
    minHeight: 46,
    justifyContent: "center",
    padding: 13,
    borderRadius: 8,
    backgroundColor: "#b91c1c",
  },

  buttonText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "bold",
    textAlign: "center",
  },

  emptyContainer: {
    paddingVertical: 35,
    alignItems: "center",
  },

  emptyTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#172554",
  },

  emptyText: {
    marginTop: 7,
    textAlign: "center",
    color: "#555555",
  },
});