import { Ionicons } from "@expo/vector-icons";
import { collection, doc, onSnapshot, serverTimestamp, updateDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import { ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { auth, db } from "../firebase/firebaseConfig";
import { adminStyles as styles } from "../lib/adminStyles";
import { showAlert } from "../lib/alert";

type User = { id: string; name?: string; fullName?: string; email?: string; studentId?: string; phone?: string; role?: string };

export default function AdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState("");
  const [form, setForm] = useState({ name: "", studentId: "", phone: "" });

  useEffect(
    () =>
      onSnapshot(
        collection(db, "users"),
        (snap) => setUsers(snap.docs.map((d) => ({ ...(d.data() as User), id: d.id }))),
        (error) => showAlert("Unable to load users", error.message)
      ),
    []
  );

  const shown = users.filter((u) =>
    [u.name, u.fullName, u.email, u.studentId].join(" ").toLowerCase().includes(search.trim().toLowerCase())
  );

  function changeRole(user: User) {
    const role = user.role === "admin" ? "student" : "admin";
    showAlert("Change Role", `Make ${user.email} ${role === "admin" ? "an admin" : "a student"}?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Confirm",
        onPress: () => {
          updateDoc(doc(db, "users", user.id), { role, updatedAt: serverTimestamp() }).catch((error) =>
            showAlert("Update Failed", error.message)
          );
        },
      },
    ]);
  }

  function startEdit(user: User) {
    setEditingId(user.id);
    setForm({ name: user.name || user.fullName || "", studentId: user.studentId || "", phone: user.phone || "" });
  }

  async function saveUser() {
    const name = form.name.trim();
    if (!name) return showAlert("Missing Name", "Please enter a name.");
    try {
      await updateDoc(doc(db, "users", editingId), {
        name,
        fullName: name,
        studentId: form.studentId.trim(),
        phone: form.phone.trim(),
        updatedAt: serverTimestamp(),
      });
      setEditingId("");
    } catch (error) {
      showAlert("Update Failed", (error as Error).message);
    }
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <TextInput style={styles.input} placeholder="Search name, email or student ID" value={search} onChangeText={setSearch} />
      <Text style={styles.subtitle}>{shown.length} user(s)</Text>
      {shown.map((user) => (
        <View key={user.id} style={styles.card}>
          <Ionicons name={user.role === "admin" ? "shield-checkmark-outline" : "person-circle-outline"} size={28} color="#172554" />
          <Text style={styles.productName}>{user.name || user.fullName || "No name"}</Text>
          <Text style={styles.infoText}>{user.email}</Text>
          <Text style={styles.infoText}>{[user.studentId, user.phone, user.role].filter(Boolean).join(" · ")}</Text>
          {editingId === user.id ? (
            <View style={{ marginTop: 12 }}>
              {(["name", "studentId", "phone"] as const).map((key) => (
                <View key={key}>
                  <Text style={styles.label}>{{ name: "Name", studentId: "Student ID", phone: "Phone" }[key]}</Text>
                  <TextInput style={styles.input} value={form[key]} onChangeText={(value) => setForm({ ...form, [key]: value })} />
                </View>
              ))}
              <TouchableOpacity style={styles.button} onPress={saveUser}>
                <Text style={styles.buttonText}>
<Ionicons name="save-outline" size={16} />{"  "}Save Changes</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelButton} onPress={() => setEditingId("")}>
                <Text style={styles.cancelText}>
<Ionicons name="close-circle-outline" size={16} />{"  "}Cancel</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity style={styles.button} onPress={() => startEdit(user)}>
              <Text style={styles.buttonText}>
<Ionicons name="create-outline" size={16} />{"  "}Edit User</Text>
            </TouchableOpacity>
          )}
          {user.id !== auth.currentUser?.uid && (
            <TouchableOpacity style={styles.button} onPress={() => changeRole(user)}>
              <Text style={styles.buttonText}>
<Ionicons name="swap-horizontal-outline" size={16} />{"  "}{user.role === "admin" ? "Make Student" : "Make Admin"}</Text>
            </TouchableOpacity>
          )}
        </View>
      ))}
    </ScrollView>
  );
}
