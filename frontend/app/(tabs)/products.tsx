import { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  FlatList, Modal, ActivityIndicator, RefreshControl, Alert
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';

const BASE_URL = 'http://192.168.9.33:5000';

export default function ProductsScreen() {
  const router = useRouter();
  const [products, setProducts] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSupplier, setSelectedSupplier] = useState('');
  const [showSupplierModal, setShowSupplierModal] = useState(false);
  const [showProductModal, setShowProductModal] = useState(false);
  const [showSupplierPicker, setShowSupplierPicker] = useState(false);
  const [pickerFor, setPickerFor] = useState<'filter' | 'product'>('filter');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // New supplier form state
  const [newSupplier, setNewSupplier] = useState({
    name: '',
    address: '',
    contactNumber: ''
  });

  // New product form state
  const [newProduct, setNewProduct] = useState({
    name: '',
    category: '',
    unit: '',
    createdBy: '',
    price: '',
    quantity: ''
  });

  // Load token and verify authentication
  useEffect(() => {
    const initializeApp = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        if (!token) {
          throw new Error('Please login to continue');
        }
        
        await fetchData(token);
      } catch (err: any) {
        handleAuthError(err);
      }
    };

    initializeApp();
  }, []);

  const fetchData = async (token: string) => {
    try {
      setLoading(true);
      setError(null);
      
      const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      };

      const [productsRes, suppliersRes] = await Promise.all([
        axios.get(`${BASE_URL}/product/allProduct`, { headers }),
        axios.get(`${BASE_URL}/supplier/allstore`, { headers })
      ]);

      setProducts(productsRes.data.data);
      setSuppliers(suppliersRes.data.data);

    } catch (err: any) {
      handleAuthError(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleAuthError = async (err: any) => {
    console.error('Authentication error:', err);
    await AsyncStorage.removeItem('token');
    Alert.alert(
      'Session Expired',
      'Please login again',
      [{ text: 'OK', onPress: () => router.replace('/login') }]
    );
  };

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      const token = await AsyncStorage.getItem('token');
      if (token) {
        await fetchData(token);
      } else {
        handleAuthError(new Error('No token found'));
      }
    } catch (err: any) {
      handleAuthError(err);
    }
  };

  const handleSupplierInputChange = (field: string, value: string) => {
    setNewSupplier(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleProductInputChange = (field: string, value: string) => {
    setNewProduct(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const addSupplier = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        throw new Error('Please login to continue');
      }

      if (!newSupplier.name.trim() || !newSupplier.address.trim() || !newSupplier.contactNumber.trim()) {
        Alert.alert('Error', 'Please fill all supplier fields');
        return;
      }

      if (!/^\+91\d{10}$/.test(newSupplier.contactNumber)) {
        Alert.alert(
          'Invalid Contact Number', 
          'Please enter a valid Indian number with +91 prefix followed by 10 digits (e.g. +919876543210)'
        );
        return;
      }

      const response = await axios.post(
        `${BASE_URL}/supplier/newstoreadd`,
        {
          name: newSupplier.name.trim(),
          address: newSupplier.address.trim(),
          contact: newSupplier.contactNumber.trim()
        },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          timeout: 10000
        }
      );

      if (response.data?.success) {
        setSuppliers(prev => [...prev, response.data.data]);
        setShowSupplierModal(false);
        setNewSupplier({ name: '', address: '', contactNumber: '' });
        Alert.alert('Success', 'Supplier added successfully');
      } else {
        throw new Error(response.data?.error || 'Invalid response from server');
      }

    } catch (err: any) {
      console.error('Supplier add error:', err);
      
      if (err.response?.status === 400) {
        Alert.alert('Validation Error', err.response.data?.error || 'Invalid data provided');
      } else if (err.response?.status === 401) {
        handleAuthError(new Error('Session expired. Please login again.'));
      } else if (err.response?.data?.error) {
        Alert.alert('Error', err.response.data.error);
      } else if (err.message) {
        Alert.alert('Error', err.message);
      } else {
        Alert.alert('Error', 'Failed to add supplier. Please try again.');
      }
    }
  };

  const addProduct = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        throw new Error('Please login to continue');
      }

      // Validate all required fields
      if (!newProduct.name.trim() || 
          !newProduct.category.trim() || 
          !newProduct.unit.trim() || 
          !newProduct.createdBy ||
          !newProduct.price.trim() ||
          !newProduct.quantity.trim()) {
        Alert.alert('Error', 'Please fill all required product fields');
        return;
      }

      // Validate numeric fields
      const price = parseFloat(newProduct.price);
      const quantity = parseInt(newProduct.quantity);
      
      if (isNaN(price) || price <= 0) {
        Alert.alert('Error', 'Please enter a valid price (greater than 0)');
        return;
      }

      if (isNaN(quantity) || quantity <= 0) {
        Alert.alert('Error', 'Please enter a valid quantity (greater than 0)');
        return;
      }

      const productData = {
        name: newProduct.name.trim(),
        category: newProduct.category.trim(),
        unit: newProduct.unit.trim(),
        createdBy: newProduct.createdBy,
        price: price,
        quantity: quantity
      };

      const response = await axios.post(
        `${BASE_URL}/product/newProduct`,
        productData,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          timeout: 10000
        }
      );

      const deleteProduct = async (productId: string) => {
  try {
    const token = await AsyncStorage.getItem('token');
    if (!token) {
      Alert.alert('Error', 'Please login to continue');
      return;
    }

    const response = await axios.delete(
      `${BASE_URL}/product/${productId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (response.data && response.data.success) {
      // UI থেকে remove করব
      setProducts(prev => prev.filter(product => product._id !== productId));
      Alert.alert('Deleted', 'Product deleted successfully');
    } else {
      Alert.alert('Error', response.data?.error || 'Failed to delete product');
    }
  } catch (err: any) {
    if (err.response?.status === 401) {
      handleAuthError(new Error('Session expired. Please login again.'));
    } else {
      Alert.alert('Error', err.message || 'Something went wrong while deleting');
    }
  }
};

      
      if (response.data?.success) {
        setProducts(prev => [...prev, response.data.data]);
        setShowProductModal(false);
        setNewProduct({
          name: '',
          category: '',
          unit: '',
          createdBy: '',
          price: '',
          quantity: ''
        });
        Alert.alert('Success', 'Product added successfully');
      } else {
        throw new Error(response.data?.error || 'Invalid response from server');
      }
    } catch (err: any) {
      console.error('Product add error:', err);
      
      let errorMessage = 'Failed to add product. Please try again.';
      
      if (err.response?.status === 401) {
        handleAuthError(new Error('Session expired. Please login again.'));
        return;
      } else if (err.response?.data?.error) {
        errorMessage = err.response.data.error;
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      Alert.alert('Error', errorMessage);
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSupplier = selectedSupplier ? product.createdBy === selectedSupplier : true;
    return matchesSearch && matchesSupplier;
  });

  const getSupplierName = (id: string) => {
    const supplier = suppliers.find(s => s._id === id);
    return supplier ? supplier.name : 'Unknown Supplier';
  };

  const renderProductItem = ({ item }: any) => (
    <TouchableOpacity style={styles.productCard}>
      <View style={styles.productHeader}>
        <Text style={styles.productName}>{item.name}</Text>
        <Text style={styles.productPrice}>৳{item.price}</Text>
      </View>
      <View style={styles.productDetails}>
        <Text style={styles.detailText}>Category: {item.category}</Text>
        <Text style={styles.detailText}>Unit: {item.unit}</Text>
        <Text style={styles.detailText}>Quantity: {item.quantity}</Text>
        <Text style={styles.detailText}>Supplier: {getSupplierName(item.createdBy)}</Text>
      </View>
    </TouchableOpacity>
  );

  if (loading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3498db" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <MaterialIcons name="error-outline" size={50} color="#e74c3c" />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={onRefresh}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <MaterialIcons name="search" size={24} color="#666" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search products..."
          placeholderTextColor="#999"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Filter */}
      <View style={styles.filterRow}>
        <TouchableOpacity 
          style={styles.filterButton}
          onPress={() => {
            setPickerFor('filter');
            setShowSupplierPicker(true);
          }}
        >
          <Text style={styles.filterButtonText}>
            {selectedSupplier ? getSupplierName(selectedSupplier) : 'All Suppliers'}
          </Text>
          <MaterialIcons name="arrow-drop-down" size={20} color="#555" />
        </TouchableOpacity>
      </View>

      {/* Action Buttons */}
      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={[styles.button, styles.supplierButton]}
          onPress={() => setShowSupplierModal(true)}
        >
          <MaterialIcons name="add-business" size={20} color="white" />
          <Text style={styles.buttonText}>Add Supplier</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.productButton]}
          onPress={() => setShowProductModal(true)}
          disabled={suppliers.length === 0}
        >
          <MaterialIcons name="add-shopping-cart" size={20} color="white" />
          <Text style={styles.buttonText}>Add Product</Text>
        </TouchableOpacity>
      </View>

      {/* Product List */}
      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => item._id}
        renderItem={renderProductItem}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
          />

   }

   
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialIcons name="error-outline" size={50} color="#ccc" />
            <Text style={styles.emptyText}>No products found</Text>
          </View>
        }
      />

      {/* Supplier Picker Modal */}
      <Modal
        visible={showSupplierPicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowSupplierPicker(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowSupplierPicker(false)}
        >
          <View style={styles.pickerModalContainer}>
            <View style={styles.pickerModalContent}>
              <Text style={styles.pickerHeader}>Select Supplier</Text>

              <TouchableOpacity
                style={styles.pickerItem}
                onPress={() => {
                  if (pickerFor === 'filter') {
                    setSelectedSupplier('');
                  } else {
                    setNewProduct(prev => ({...prev, createdBy: ''}));
                  }
                  setShowSupplierPicker(false);
                }}
              >
                <Text style={styles.pickerItemText}>All Suppliers</Text>
                {((pickerFor === 'filter' && !selectedSupplier) || 
                 (pickerFor === 'product' && !newProduct.createdBy)) && (
                  <MaterialIcons name="check" size={20} color="#4CAF50" />
                )}
              </TouchableOpacity>

              {suppliers.map((supplier) => (
                <TouchableOpacity
                  key={supplier._id}
                  style={styles.pickerItem}
                  onPress={() => {
                    if (pickerFor === 'filter') {
                      setSelectedSupplier(supplier._id);
                    } else {
                      setNewProduct(prev => ({...prev, createdBy: supplier._id}));
                    }
                    setShowSupplierPicker(false);
                  }}
                >
                  <Text style={styles.pickerItemText}>{supplier.name}</Text>
                  {((pickerFor === 'filter' && selectedSupplier === supplier._id) || 
                   (pickerFor === 'product' && newProduct.createdBy === supplier._id)) && (
                    <MaterialIcons name="check" size={20} color="#4CAF50" />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Supplier Modal */}
      <Modal
        visible={showSupplierModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowSupplierModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.supplierModalContent}>
            <Text style={styles.modalTitle}>Add New Supplier</Text>
            
            <TextInput
              style={styles.input}
              placeholder="Supplier Name *"
              value={newSupplier.name}
              onChangeText={(text) => handleSupplierInputChange('name', text)}
            />
            
            <TextInput
              style={styles.input}
              placeholder="Address *"
              value={newSupplier.address}
              onChangeText={(text) => handleSupplierInputChange('address', text)}
            />
            
            <TextInput
              style={styles.input}
              placeholder="Contact Number (+91XXXXXXXXXX) *"
              keyboardType="phone-pad"
              value={newSupplier.contactNumber}
              onChangeText={(text) => {
                let formattedText = text;
                if (!text.startsWith('+91') && text.length > 0) {
                  formattedText = '+91' + text.replace(/^\+91/, '');
                }
                handleSupplierInputChange('contactNumber', formattedText);
              }}
              maxLength={13}
            />
            
            <View style={styles.modalButtonContainer}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowSupplierModal(false)}
              >
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.modalButton, styles.submitButton]}
                onPress={addSupplier}
                disabled={!newSupplier.name || !newSupplier.address || !newSupplier.contactNumber}
              >
                <Text style={styles.modalButtonText}>Add Supplier</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Product Modal */}
      <Modal
        visible={showProductModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowProductModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.productModalContent}>
            <Text style={styles.modalTitle}>Add New Product</Text>
            
            <TextInput
              style={styles.input}
              placeholder="Product Name *"
              value={newProduct.name}
              onChangeText={(text) => handleProductInputChange('name', text)}
            />
            
            <TextInput
              style={styles.input}
              placeholder="Category *"
              value={newProduct.category}
              onChangeText={(text) => handleProductInputChange('category', text)}
            />
            
            <TextInput
              style={styles.input}
              placeholder="Unit (kg, pcs, etc.) *"
              value={newProduct.unit}
              onChangeText={(text) => handleProductInputChange('unit', text)}
            />
            
            <TextInput
              style={styles.input}
              placeholder="Price *"
              keyboardType="decimal-pad"
              value={newProduct.price}
              onChangeText={(text) => handleProductInputChange('price', text)}
            />
            
            <TextInput
              style={styles.input}
              placeholder="Quantity *"
              keyboardType="numeric"
              value={newProduct.quantity}
              onChangeText={(text) => handleProductInputChange('quantity', text)}
            />
            
            <TouchableOpacity
              style={styles.pickerInput}
              onPress={() => {
                setPickerFor('product');
                setShowSupplierPicker(true);
              }}
            >
              <Text style={newProduct.createdBy ? styles.pickerTextSelected : styles.pickerText}>
                {newProduct.createdBy ? getSupplierName(newProduct.createdBy) : 'Select Supplier *'}
              </Text>
              <MaterialIcons name="arrow-drop-down" size={24} color="#666" />
            </TouchableOpacity>
            
            <View style={styles.modalButtonContainer}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowProductModal(false)}
              >
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.modalButton, styles.submitButton]}
                onPress={addProduct}
                disabled={!newProduct.name || !newProduct.category || !newProduct.unit || 
                         !newProduct.createdBy || !newProduct.price || !newProduct.quantity}
              >
                <Text style={styles.modalButtonText}>Add Product</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 8,
    paddingHorizontal: 15,
    marginBottom: 16,
    height: 50,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    fontSize: 16,
    color: '#333',
    marginLeft: 10,
  },
  filterRow: {
    marginBottom: 16,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  filterButtonText: {
    fontSize: 16,
    color: '#555',
    flex: 1,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    flex: 1,
    marginHorizontal: 5,
  },
  supplierButton: {
    backgroundColor: '#3498db',
  },
  productButton: {
    backgroundColor: '#2ecc71',
  },
  buttonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
    marginLeft: 8,
  },
  listContent: {
    paddingBottom: 20,
  },
  productCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  productHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  productName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  productPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#27ae60',
  },
  productDetails: {
    marginTop: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#7f8c8d',
    marginBottom: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pickerModalContainer: {
    width: '80%',
    backgroundColor: 'white',
    borderRadius: 8,
    maxHeight: '60%',
  },
  pickerModalContent: {
    padding: 20,
  },
  pickerHeader: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  pickerItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  pickerItemText: {
    fontSize: 16,
  },
  supplierModalContent: {
    width: '90%',
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 20,
  },
  productModalContent: {
    width: '90%',
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  input: {
    height: 50,
    borderColor: '#ddd',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 15,
    marginBottom: 15,
    backgroundColor: '#fff',
  },
  pickerInput: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 50,
    borderColor: '#ddd',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 15,
    marginBottom: 15,
    backgroundColor: '#fff',
  },
  pickerText: {
    color: '#999',
  },
  pickerTextSelected: {
    color: '#333',
  },
  modalButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  modalButton: {
    flex: 1,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  cancelButton: {
    backgroundColor: '#e74c3c',
  },
  submitButton: {
    backgroundColor: '#2ecc71',
  },
  modalButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#e74c3c',
    marginVertical: 10,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#3498db',
    padding: 10,
    borderRadius: 5,
  },
  retryButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 16,
    color: '#95a5a6',
    marginTop: 10,
  },
});