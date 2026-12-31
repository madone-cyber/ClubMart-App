import { Ionicons } from "@expo/vector-icons";
import { showAlert } from "../lib/alert";
import { useEffect, useState } from "react";

import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { router } from "expo-router";

import {
  doc,
  getDoc,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";

import {
  signOut,
  updateProfile,
} from "firebase/auth";

import { auth, db } from "../firebase/firebaseConfig";

export default function ProfileScreen() {
  const [name, setName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    const currentUser = auth.currentUser;

    if (!currentUser) {
      showAlert(
        "Login Required",
        "Please log in again."
      );

      router.replace("/");
      return;
    }

    try {
      setEmail(currentUser.email ?? "");

      const userReference = doc(
        db,
        "users",
        currentUser.uid
      );

      const userSnapshot = await getDoc(userReference);

      if (userSnapshot.exists()) {
        const userData = userSnapshot.data();

        setName(
          userData.name ??
          userData.fullName ??
          currentUser.displayName ??
          ""
        );

        setStudentId(userData.studentId ?? "");
        setPhone(userData.phone ?? "");
      } else {
        setName(currentUser.displayName ?? "");
      }
    } catch (error) {
      console.log("LOAD PROFILE ERROR:", error);

      showAlert(
        "Error",
        "Unable to load your profile."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveProfile() {
    if (!name.trim()) {
      showAlert(
        "Name Required",
        "Please enter your full name."
      );

      return;
    }

    if (!studentId.trim()) {
      showAlert(
        "Student ID Required",
        "Please enter your student ID."
      );

      return;
    }

    if (!phone.trim()) {
      showAlert(
        "Phone Required",
        "Please enter your phone number."
      );

      return;
    }

    const currentUser = auth.currentUser;

    if (!currentUser) {
      showAlert(
        "Login Required",
        "Please log in again."
      );

      return;
    }

    try {
      setSaving(true);

      await updateDoc(
        doc(db, "users", currentUser.uid),
        {
          name: name.trim(),
          studentId: studentId.trim(),
          phone: phone.trim(),
          updatedAt: serverTimestamp(),
        }
      );

      await updateProfile(currentUser, {
        displayName: name.trim(),
      });

      showAlert(
        "Profile Updated",
        "Your profile has been saved successfully."
      );
    } catch (error: any) {
      console.log(
        "UPDATE PROFILE ERROR:",
        error.code,
        error.message
      );

      showAlert(
        "Update Failed",
        error.message ??
        "Unable to update your profile."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    showAlert(
      "Logout",
      "Are you sure you want to log out?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Logout",
          style: "destructive",
          onPress: async () => {
            try {
              await signOut(auth);
              router.replace("/");
            } catch {
              showAlert(
                "Logout Failed",
                "Unable to log out."
              );
            }
          },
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
          Loading profile...
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {name
                ? name.charAt(0).toUpperCase()
                : "U"}
            </Text>
          </View>

          <Text style={styles.title}>
            My Profile
          </Text>

          <Text style={styles.subtitle}>
            Manage your ClubMart account.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>
            Full Name
          </Text>

          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Enter your full name"
            placeholderTextColor="#6B7280"
          />

          <Text style={styles.label}>
            Student ID
          </Text>

          <TextInput
            style={styles.input}
            value={studentId}
            onChangeText={setStudentId}
            placeholder="Enter your student ID"
            placeholderTextColor="#6B7280"
            autoCapitalize="characters"
          />

          <Text style={styles.label}>
            Phone Number
          </Text>

          <TextInput
            style={styles.input}
            value={phone}
            onChangeText={setPhone}
            placeholder="Enter your phone number"
            placeholderTextColor="#6B7280"
            keyboardType="phone-pad"
          />

          <Text style={styles.label}>
            Email
          </Text>

          <TextInput
            style={[
              styles.input,
              styles.disabledInput,
            ]}
            value={email}
            editable={false}
          />

          <Text style={styles.emailNote}>
            Email cannot be changed from this page.
          </Text>

          <TouchableOpacity
            style={[
              styles.saveButton,
              saving && styles.disabledButton,
            ]}
            onPress={handleSaveProfile}
            disabled={saving}
          >
            <Text style={styles.buttonText}>
<Ionicons name="save-outline" size={16} />{"  "}
              {saving
                ? "Saving..."
                : "Save Changes"}
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <Text style={styles.buttonText}>
<Ionicons name="log-out-outline" size={16} />{"  "}
            Logout
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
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

  header: {
    alignItems: "center",
    marginTop: 20,
    marginBottom: 24,},

  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#172554",},

  avatarText: {
    color: "#ffffff",
    fontSize: 38,
    fontWeight: "700",},

  title: {
    marginTop: 14,
    fontSize: 29,
    fontWeight: "700",
    color: "#172554",},

  subtitle: {
    marginTop: 6,
    fontSize: 15,
    color: "#555555",},

  card: {
    padding: 20,
    borderRadius: 10,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },

  label: {
    marginBottom: 7,
    fontSize: 15,
    fontWeight: "700",
    color: "#172554",},

  input: {
    height: 50,
    marginBottom: 17,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 10,
    backgroundColor: "#ffffff",
    color: "#111827",
    fontSize: 15,},

  disabledInput: {
    backgroundColor: "#e5e7eb",
    color: "#6b7280",},

  emailNote: {
    marginTop: -9,
    marginBottom: 18,
    color: "#6b7280",
    fontSize: 12,},

  saveButton: {
    padding: 15,
    borderRadius: 10,
    backgroundColor: "#172554",},

  disabledButton: {
    opacity: 0.6,},

  logoutButton: {
    marginTop: 18,
    padding: 15,
    borderRadius: 10,
    backgroundColor: "#b91c1c",},

  buttonText: {
    color: "#ffffff",
    textAlign: "center",
    fontSize: 16,
    fontWeight: "700",},

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fafafa",},

  loadingText: {
    marginTop: 12,
    color: "#555555",},
});