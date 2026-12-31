import { PasswordInput } from "../lib/PasswordInput";
import { Ionicons } from "@expo/vector-icons";
import { showAlert } from "../lib/alert";
import { router } from "expo-router";
import { useState } from "react";

import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
} from "react-native";

import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";

import { auth, db } from "../firebase/firebaseConfig";

export default function SignUpScreen() {
  const [fullName, setFullName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] =
    useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignUp() {
    if (
      !fullName.trim() ||
      !studentId.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !password.trim() ||
      !confirmPassword.trim()
    ) {
      showAlert(
        "Incomplete Information",
        "Please complete all fields."
      );
      return;
    }

    if (!email.includes("@")) {
      showAlert(
        "Invalid Email",
        "Please enter a valid email address."
      );
      return;
    }

    if (password.length < 6) {
      showAlert(
        "Invalid Password",
        "Password must contain at least 6 characters."
      );
      return;
    }

    if (password !== confirmPassword) {
      showAlert(
        "Password Error",
        "Password and confirm password do not match."
      );
      return;
    }

    try {
      setLoading(true);

      const userCredential =
        await createUserWithEmailAndPassword(
          auth,
          email.trim().toLowerCase(),
          password
        );

      const user = userCredential.user;

      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        fullName: fullName.trim(),
        studentId: studentId.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        role: "student",
        createdAt: serverTimestamp(),
      });

      showAlert(
        "Registration Successful",
        "Your ClubMart account has been created.",
        [
          {
            text: "Go to Login",
            onPress: () => router.replace("/"),
          },
        ]
      );
    } catch (error: any) {
      let message = "Unable to create the account.";

      if (error.code === "auth/email-already-in-use") {
        message =
          "This email address is already registered.";
      } else if (error.code === "auth/invalid-email") {
        message = "The email address is invalid.";
      } else if (error.code === "auth/weak-password") {
        message =
          "The password is too weak. Use at least 6 characters.";
      } else if (
        error.code === "auth/network-request-failed"
      ) {
        message =
          "Network error. Please check your internet connection.";
      }

      showAlert("Registration Failed", message);
    } finally {
      setLoading(false);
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
        showsVerticalScrollIndicator={false}
      >
        <Image
          source={require("../assets/images/icon.png")}
          style={styles.logoImage}
          resizeMode="contain"
        />

        <Text style={styles.title}>Create Account</Text>

        <Text style={styles.subtitle}>
          Register as a ClubMart student user
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Full Name"
          placeholderTextColor="#808080"
          value={fullName}
          onChangeText={setFullName}
          editable={!loading}
        />

        <TextInput
          style={styles.input}
          placeholder="Student ID"
          placeholderTextColor="#808080"
          value={studentId}
          onChangeText={setStudentId}
          autoCapitalize="none"
          editable={!loading}
        />

        <TextInput
          style={styles.input}
          placeholder="Student Email"
          placeholderTextColor="#808080"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          editable={!loading}
        />

        <TextInput
          style={styles.input}
          placeholder="Phone Number"
          placeholderTextColor="#808080"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          editable={!loading}
        />

        <PasswordInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor="#808080"
          value={password}
          onChangeText={setPassword}
          editable={!loading}
        />

        <PasswordInput
          style={styles.input}
          placeholder="Confirm Password"
          placeholderTextColor="#808080"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          editable={!loading}
        />

        <TouchableOpacity
          style={[
            styles.signupButton,
            loading && styles.disabledButton,
          ]}
          onPress={handleSignUp}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
<Ionicons name="person-add-outline" size={16} />{"  "}
            {loading
              ? "Creating Account..."
              : "Create Account"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => router.back()}
          disabled={loading}
        >
          <Text style={styles.backLink}>
<Ionicons name="log-in-outline" size={16} />{"  "}
            Already have an account? Login
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,},

  container: {
    flexGrow: 1,
    padding: 24,
    paddingBottom: 40,
    backgroundColor: "#fafafa",
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
  },

  logoImage: {
    width: 110,
    height: 110,
    alignSelf: "center",
    marginTop: 15,
    marginBottom: 8,},

  title: {
    fontSize: 31,
    fontWeight: "700",
    textAlign: "center",
    color: "#172554",},

  subtitle: {
    marginTop: 7,
    marginBottom: 28,
    fontSize: 15,
    textAlign: "center",
    color: "#555555",},

  input: {
    color: "#000000",
    height: 50,
    marginBottom: 14,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "#cccccc",
    borderRadius: 10,
    backgroundColor: "#ffffff",},

  signupButton: {
    marginTop: 7,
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

  backLink: {
    marginTop: 22,
    marginBottom: 30,
    textAlign: "center",
    color: "#172554",
    textDecorationLine: "underline",},
});