import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";

// change to your backend IP
const API_BASE_URL = "http://192.168.9.33:5000"; // <-- update with your PC IP

interface Supplier {
  _id: string;
  name: string;
}

interface Product {
  _id: string;
  productName: string;
  price: number;
  supplierId: string;
}

export default function CompareScreen() {
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedProduct, setExpandedProduct] = useState<string | null>(null);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [productGroups, setProductGroups] = useState<
    Record<string, Product[]>
  >({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 🔹 fetch suppliers & products
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [supplierRes, productRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/suppliers`),
        axios.get(`${API_BASE_URL}/products`),
      ]);

      // backend jodi array pathay
      const suppliersData = Array.isArray(supplierRes.data)
        ? supplierRes.data
        : supplierRes.data.data;

      const productsData = Array.isArray(productRes.data)
        ? productRes.data
        : productRes.data.data;

      setSuppliers(suppliersData);

      // 🔹 group products by productName
      const groups: Record<string, Product[]> = {};
      productsData.forEach((p: Product) => {
        if (!p.productName) return;
        const name = p.productName.trim();
        if (!groups[name]) groups[name] = [];
        groups[name].push(p);
      });

      setProductGroups(groups);
    } catch (err) {
      console.error("API fetch error:", err);
      setError("Failed to load data. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const getSupplierName = (id: string) =>
    suppliers.find((s) => s._id === id)?.name || "Unknown Supplier";

  const filteredProducts = Object.keys(productGroups).filter((name) =>
    name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading)
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007bff" />
      </View>
    );

  if (error)
    return (
      <View style={styles.center}>
        <Text style={{ color: "red" }}>{error}</Text>
      </View>
    );

  return (
    <View style={styles.container}>
      {/* search bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#777" />
        <TextInput
          placeholder="Search product..."
          style={styles.input}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* product list */}
      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => item}
        renderItem={({ item }) => {
          const products = productGroups[item];
          // sort by price (low to high)
          const sorted = [...products].sort((a, b) => a.price - b.price);

          return (
            <View style={styles.card}>
              <TouchableOpacity
                onPress={() =>
                  setExpandedProduct(expandedProduct === item ? null : item)
                }
              >
                <Text style={styles.productName}>{item}</Text>
                <Text style={styles.cheapest}>
                  Lowest Price: ₹{sorted[0]?.price} (
                  {getSupplierName(sorted[0]?.supplierId)})
                </Text>
              </TouchableOpacity>

              {expandedProduct === item &&
                sorted.map((p) => (
                  <View key={p._id} style={styles.priceRow}>
                    <Text style={styles.supplierName}>
                      {getSupplierName(p.supplierId)}
                    </Text>
                    <Text style={styles.price}>₹{p.price}</Text>
                  </View>
                ))}
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 12, backgroundColor: "#f5f5f5" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  searchContainer: {
    flexDirection: "row",
    backgroundColor: "#fff",
    padding: 8,
    borderRadius: 8,
    marginBottom: 12,
    alignItems: "center",
  },
  input: { flex: 1, marginLeft: 8 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    elevation: 2,
  },
  productName: { fontSize: 16, fontWeight: "bold" },
  cheapest: { color: "green", marginTop: 4 },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
    paddingVertical: 4,
    borderTopWidth: 0.5,
    borderTopColor: "#ddd",
  },
  supplierName: { fontSize: 14 },
  price: { fontWeight: "600" },
});
