import { PasswordInput } from "../lib/PasswordInput";
import { Ionicons } from "@expo/vector-icons";
import { showAlert } from "../lib/alert";
import { router } from "expo-router";
import { useState } from "react";

import {
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";

import { auth, db } from "../firebase/firebaseConfig";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password.trim()) {
      showAlert(
        "Incomplete Information",
        "Please enter your email and password."
      );
      return;
    }

    try {
      setLoading(true);

      const userCredential =
        await signInWithEmailAndPassword(
          auth,
          cleanEmail,
          password
        );

      const user = userCredential.user;

      const userDocument = await getDoc(
        doc(db, "users", user.uid)
      );

      if (!userDocument.exists()) {
        showAlert(
          "Profile Not Found",
          "Your account exists, but your Firestore profile is missing."
        );
        return;
      }

      const userData = userDocument.data();
      const role = userData.role;

      if (role === "admin") {
        router.replace("/admin-dashboard");
      } else {
        router.replace("/home");
      }
    } catch (error: any) {
      console.log(
        "LOGIN ERROR:",
        error.code,
        error.message
      );

      let message = "Unable to log in.";

      if (
        error.code === "auth/invalid-credential" ||
        error.code === "auth/wrong-password" ||
        error.code === "auth/user-not-found"
      ) {
        message = "Incorrect email or password.";
      } else if (error.code === "auth/invalid-email") {
        message = "Please enter a valid email address.";
      } else if (error.code === "auth/too-many-requests") {
        message =
          "Too many unsuccessful attempts. Please try again later.";
      } else if (
        error.code === "auth/network-request-failed"
      ) {
        message =
          "Network error. Please check your internet connection.";
      } else if (error.code === "permission-denied") {
        message =
          "Firestore permission denied. Check your database rules.";
      }

      showAlert("Login Failed", message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <Image
          source={require("../assets/images/icon.png")}
          style={styles.logoImage}
          resizeMode="contain"
        />

        <Text style={styles.title}>ClubMart</Text>

        <Text style={styles.subtitle}>
          Campus Club Merchandise App
        </Text>

        <Text style={styles.label}>Email</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter your email"
          placeholderTextColor="#808080"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          editable={!loading}
        />

        <Text style={styles.label}>Password</Text>

        <PasswordInput
          style={styles.input}
          placeholder="Enter your password"
          placeholderTextColor="#808080"
          value={password}
          onChangeText={setPassword}
          editable={!loading}
        />

        <TouchableOpacity
          style={[
            styles.loginButton,
            loading && styles.disabledButton,
          ]}
          onPress={handleLogin}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
<Ionicons name="log-in-outline" size={16} />{"  "}
            {loading ? "Logging In..." : "Login"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => router.push("/signup")}
          disabled={loading}
        >
          <Text style={styles.signupLink}>
<Ionicons name="person-add-outline" size={16} />{"  "}
            Don&apos;t have an account? Sign Up
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#fafafa",
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
  },

  card: {
    padding: 24,
    borderRadius: 10,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },

  logoImage: {
    width: 120,
    height: 120,
    alignSelf: "center",
    marginBottom: 8,},

  title: {
    fontSize: 34,
    fontWeight: "700",
    textAlign: "center",
    color: "#172554",},

  subtitle: {
    marginTop: 7,
    marginBottom: 30,
    fontSize: 16,
    textAlign: "center",
    color: "#555555",},

  label: {
    marginBottom: 7,
    fontSize: 15,
    fontWeight: "600",
    color: "#222222",},

  input: {
    height: 50,
    marginBottom: 18,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "#cccccc",
    borderRadius: 10,
    backgroundColor: "#ffffff",
    color: "#000000",},

  loginButton: {
    marginTop: 5,
    padding: 15,
    borderRadius: 10,
    backgroundColor: "#172554",},

  disabledButton: {
    opacity: 0.6,},

  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",},

  signupLink: {
    marginTop: 22,
    textAlign: "center",
    color: "#172554",
    textDecorationLine: "underline",},
});