import React, { useState } from 'react';
import { View, Text, Modal, TextInput, TouchableOpacity, StyleSheet, Alert, Animated, Easing } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

interface Supplier {
  id: string;
  name: string;
  phone?: string;
}

interface ProductModalProps {
  visible: boolean;
  onClose: () => void;
  onAddProduct: (product: {
    productName: string;
    quantity: string;
    price: number;
    supplierId: string;
    purchaseDate: string;
  }) => void;
  suppliers: Supplier[];
}

export default function ProductModal({ 
  visible = false, 
  onClose = () => {}, 
  onAddProduct = () => {}, 
  suppliers = [] 
}: ProductModalProps) {
  const [productName, setProductName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [price, setPrice] = useState('');
  const [supplierId, setSupplierId] = useState(suppliers[0]?.id || '');
  const [purchaseDate, setPurchaseDate] = useState(new Date().toISOString().split('T')[0]);
  const [showPicker, setShowPicker] = useState(false);
  const [scaleValue] = useState(new Animated.Value(1));

  const animateButton = () => {
    Animated.sequence([
      Animated.timing(scaleValue, {
        toValue: 0.95,
        duration: 100,
        easing: Easing.ease,
        useNativeDriver: true
      }),
      Animated.timing(scaleValue, {
        toValue: 1,
        duration: 100,
        easing: Easing.ease,
        useNativeDriver: true
      })
    ]).start();
  };

  const handleSubmit = () => {
    if (!productName.trim()) {
      Alert.alert('Error', 'Please enter a product name');
      return;
    }
    if (!quantity.trim()) {
      Alert.alert('Error', 'Please enter a quantity');
      return;
    }
    if (!price.trim() || isNaN(Number(price))) {
      Alert.alert('Error', 'Please enter a valid price');
      return;
    }
    if (!supplierId) {
      Alert.alert('Error', 'Please select a supplier');
      return;
    }

    animateButton();
    onAddProduct({
      productName,
      quantity,
      price: Number(price),
      supplierId,
      purchaseDate,
    });

    // Reset form
    setProductName('');
    setQuantity('');
    setPrice('');
    setSupplierId(suppliers[0]?.id || '');
    setPurchaseDate(new Date().toISOString().split('T')[0]);
  };

  const selectedSupplierName = suppliers.find(s => s.id === supplierId)?.name || 'Select supplier';

  return (
    <Modal 
      visible={visible} 
      animationType="slide" 
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add New Product</Text>
            
            <View style={styles.inputContainer}>
              <MaterialIcons name="local-offer" size={20} color="#7f8c8d" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Product Name"
                placeholderTextColor="#95a5a6"
                value={productName}
                onChangeText={setProductName}
              />
            </View>
            
            <View style={styles.inputContainer}>
              <MaterialIcons name="format-list-numbered" size={20} color="#7f8c8d" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Quantity (e.g., 1peti)"
                placeholderTextColor="#95a5a6"
                value={quantity}
                onChangeText={setQuantity}
              />
            </View>
            
            <View style={styles.inputContainer}>
              <MaterialIcons name="attach-money" size={20} color="#7f8c8d" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Price"
                placeholderTextColor="#95a5a6"
                value={price}
                onChangeText={setPrice}
                keyboardType="numeric"
              />
            </View>
            
            <TouchableOpacity 
              style={styles.pickerContainer}
              onPress={() => setShowPicker(true)}
              disabled={suppliers.length === 0}
              activeOpacity={0.8}
            >
              <MaterialIcons name="business" size={20} color="#7f8c8d" style={styles.inputIcon} />
              <View style={styles.picker}>
                <Text style={[
                  styles.pickerText,
                  supplierId ? {} : { color: '#95a5a6' }
                ]}>
                  {selectedSupplierName}
                </Text>
                <MaterialIcons name="arrow-drop-down" size={24} color="#7f8c8d" />
              </View>
            </TouchableOpacity>

            <View style={styles.inputContainer}>
              <MaterialIcons name="event" size={20} color="#7f8c8d" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Purchase Date (YYYY-MM-DD)"
                placeholderTextColor="#95a5a6"
                value={purchaseDate}
                onChangeText={setPurchaseDate}
              />
            </View>
            
            <View style={styles.buttonContainer}>
              <Animated.View style={{ transform: [{ scale: scaleValue }] }}>
                <TouchableOpacity 
                  style={[styles.button, styles.cancelButton]} 
                  onPress={() => {
                    animateButton();
                    onClose();
                  }}
                  activeOpacity={0.8}
                >
                  <Text style={styles.buttonText}>Cancel</Text>
                </TouchableOpacity>
              </Animated.View>
              
              <Animated.View style={{ transform: [{ scale: scaleValue }] }}>
                <TouchableOpacity 
                  style={[styles.button, styles.submitButton]}
                  onPress={handleSubmit}
                  disabled={suppliers.length === 0}
                  activeOpacity={0.8}
                >
                  <Text style={styles.buttonText}>Add Product</Text>
                </TouchableOpacity>
              </Animated.View>
            </View>

            {suppliers.length === 0 && (
              <View style={styles.warningContainer}>
                <MaterialIcons name="warning" size={20} color="#e74c3c" />
                <Text style={styles.warningText}>
                  Please add suppliers first before adding products
                </Text>
              </View>
            )}
          </View>
        </View>
      </View>

      {/* Supplier Picker Modal */}
      <Modal
        visible={showPicker}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowPicker(false)}
      >
        <TouchableOpacity 
          style={styles.pickerModalOverlay}
          activeOpacity={1}
          onPress={() => setShowPicker(false)}
        >
          <View style={styles.pickerModalContainer}>
            <View style={styles.pickerModalContent}>
              <Text style={styles.pickerHeader}>Select Supplier</Text>
              {suppliers.map((supplier) => (
                <TouchableOpacity
                  key={supplier.id}
                  style={styles.pickerItem}
                  onPress={() => {
                    setSupplierId(supplier.id);
                    setShowPicker(false);
                  }}
                >
                  <Text style={styles.pickerItemText}>{supplier.name}</Text>
                  {supplier.id === supplierId && (
                    <MaterialIcons name="check" size={20} color="#4CAF50" />
                  )}
                </TouchableOpacity>
              ))}
              <TouchableOpacity
                style={styles.pickerCancel}
                onPress={() => setShowPicker(false)}
              >
                <Text style={styles.pickerCancelText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '90%',
    maxWidth: 400,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2c3e50',
    marginBottom: 20,
    textAlign: 'center',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    marginBottom: 15,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: '#eee',
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    height: 50,
    fontSize: 16,
    color: '#2c3e50',
  },
  pickerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    marginBottom: 15,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: '#eee',
    height: 50,
  },
  picker: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pickerText: {
    fontSize: 16,
    color: '#2c3e50',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  button: {
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cancelButton: {
    backgroundColor: '#e74c3c',
  },
  submitButton: {
    backgroundColor: '#2ecc71',
  },
  buttonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
  },
  warningContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 15,
    padding: 10,
    backgroundColor: '#fdecea',
    borderRadius: 8,
  },
  warningText: {
    color: '#e74c3c',
    marginLeft: 10,
    fontSize: 14,
  },
  pickerModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pickerModalContainer: {
    width: '90%',
    maxWidth: 400,
  },
  pickerModalContent: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 10,
  },
  pickerHeader: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 15,
    color: '#2c3e50',
    textAlign: 'center',
  },
  pickerItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f1f1',
  },
  pickerItemText: {
    fontSize: 16,
    color: '#34495e',
  },
  pickerCancel: {
    marginTop: 10,
    padding: 15,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  pickerCancelText: {
    fontSize: 16,
    color: '#e74c3c',
    fontWeight: '600',
  },
});