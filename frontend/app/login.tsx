import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Alert,
} from "react-native";
import { router } from "expo-router";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please fill all fields");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        "http://192.168.9.33:5000/user/login",
        {
          email: email.trim().toLowerCase(),
          password: password,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
          timeout: 10000,
        }
      );

      // ✅ Backend থেকে আসা token field অনুযায়ী
      const token =
        response.data.token || response.data.auth_Token?.auth_Token;

      if (token) {
        await AsyncStorage.setItem("token", token);
        console.log("Token saved:", token);
        Alert.alert("Success", "Login successful!");
        router.replace("/(tabs)/dashboard"); // Dashboard এ redirect
      } else {
        throw new Error("No token received from server");
      }
    } catch (error: any) {
      console.error("Login error:", error.response?.data || error.message);

      if (error.response?.status === 401) {
        Alert.alert("Error", "Invalid email or password");
      } else if (error.code === "ECONNABORTED") {
        Alert.alert("Error", "Connection timeout. Check your network.");
      } else {
        Alert.alert(
          "Error",
          error.response?.data?.message || "Login failed. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <Text style={styles.title}>Welcome Back</Text>
      <Text style={styles.subtitle}>Login to continue</Text>

      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor="#aaa"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
      />

      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor="#aaa"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TouchableOpacity
        style={[styles.button, loading && { opacity: 0.7 }]}
        onPress={handleLogin}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? "Logging in..." : "Login"}
        </Text>
      </TouchableOpacity>

      <Text style={styles.footerText}>
        Don't have an account?{" "}
        <Text onPress={() => router.push("/register")} style={styles.link}>
          Sign up
        </Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#720c53ff",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: "#eee",
    marginBottom: 30,
  },
  input: {
    width: "100%",
    backgroundColor: "rgba(255,255,255,0.15)",
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    color: "#fff",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
  },
  button: {
    width: "100%",
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: {
    color: "#660d57ff",
    fontWeight: "bold",
    fontSize: 16,
  },
  footerText: {
    color: "#fff",
    marginTop: 20,
  },
  link: {
    fontWeight: "bold",
    color: "#fff",
    textDecorationLine: "underline",
  },
});
