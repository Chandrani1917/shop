import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Button,Animated, Easing } from 'react-native';
import { useState, useEffect, useRef } from 'react';
import { dummyProducts } from '../../app-example/dummyData';
import PriceChart from '../components/PriceChart';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { Dimensions } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
 
const { width } = Dimensions.get('window');

const handleLogout = async () => {
    await AsyncStorage.removeItem('token');
    router.replace('/login');
}
export default function DashboardScreen() {
  const [dailyTotal, setDailyTotal] = useState(0);
  const [weeklyTotal, setWeeklyTotal] = useState(0);
  const [monthlyTotal, setMonthlyTotal] = useState(0);
  const [activeTab, setActiveTab] = useState('day');
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    // Calculate totals
    const today = new Date().toISOString().split('T')[0];
    const todayProducts = dummyProducts.filter(p => p.purchaseDate === today);
    setDailyTotal(todayProducts.reduce((sum, p) => sum + p.price, 0));

    // For demo, consider all products as this week/month
    setWeeklyTotal(dummyProducts.reduce((sum, p) => sum + p.price, 0));
    setMonthlyTotal(dummyProducts.reduce((sum, p) => sum + p.price, 0));

    // Animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const renderTabContent = () => {
    switch (activeTab) {
      case 'day':
        return dailyTotal;
      case 'week':
        return weeklyTotal;
      case 'month':
        return monthlyTotal;
      default:
        return dailyTotal;
    }
  };

  return (
    <ScrollView style={styles.container}>

      <Button 
        title="Logout" 
        onPress={handleLogout}
      />
    
      <View style={styles.tabContainer}>
        <TouchableOpacity 
          style={[styles.tabButton, activeTab === 'day' && styles.activeTab]}
          onPress={() => setActiveTab('day')}
        >
          <MaterialIcons 
            name="today" 
            size={20} 
            color={activeTab === 'day' ? '#fff' : '#6C63FF'} 
          />
          <Text style={[styles.tabText, activeTab === 'day' && styles.activeTabText]}>Day</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.tabButton, activeTab === 'week' && styles.activeTab]}
          onPress={() => setActiveTab('week')}
        >
          <MaterialIcons 
            name="date-range" 
            size={20} 
            color={activeTab === 'week' ? '#fff' : '#6C63FF'} 
          />
          <Text style={[styles.tabText, activeTab === 'week' && styles.activeTabText]}>Week</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.tabButton, activeTab === 'month' && styles.activeTab]}
          onPress={() => setActiveTab('month')}
        >
          <MaterialIcons 
            name="calendar-today" 
            size={20} 
            color={activeTab === 'month' ? '#fff' : '#6C63FF'} 
          />
          <Text style={[styles.tabText, activeTab === 'month' && styles.activeTabText]}>Month</Text>
        </TouchableOpacity>
      </View>

      <LinearGradient
        colors={['#6C63FF', '#8A7CFF']}
        style={styles.summaryCard}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        <Text style={styles.summaryLabel}>Total {activeTab === 'day' ? 'Daily' : activeTab === 'week' ? 'Weekly' : 'Monthly'} Expense</Text>
        <Text style={styles.summaryAmount}>৳{renderTabContent().toLocaleString()}</Text>
        <View style={styles.summaryFooter}>
          <View style={styles.summaryFooterItem}>
            <Text style={styles.summaryFooterLabel}>Highest</Text>
            <Text style={styles.summaryFooterValue}>৳{Math.max(...dummyProducts.map(p => p.price))}</Text>
          </View>
          <View style={styles.summaryFooterItem}>
            <Text style={styles.summaryFooterLabel}>Average</Text>
            <Text style={styles.summaryFooterValue}>৳{(dummyProducts.reduce((sum, p) => sum + p.price, 0) / dummyProducts.length).toFixed(2)}</Text>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <MaterialIcons name="trending-up" size={24} color="#4CAF50" />
          <Text style={styles.statValue}>৳{(dailyTotal * 1.2).toLocaleString()}</Text>
          <Text style={styles.statLabel}>Projected</Text>
        </View>
        
        <View style={styles.statCard}>
          <MaterialIcons name="shopping-cart" size={24} color="#FF9800" />
          <Text style={styles.statValue}>{dummyProducts.length}</Text>
          <Text style={styles.statLabel}>Purchases</Text>
        </View>
      </View>

      <PriceChart products={dummyProducts} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
    padding: 16,
  },

  tabContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 5,
    marginTop:50,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: '#6C63FF',
  },
  tabText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '600',
    color: '#6C63FF',
  },
  activeTabText: {
    color: '#fff',
  },
  summaryCard: {
    borderRadius: 16,
    padding: 24,
    marginBottom: 20,
    elevation: 5,
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
  },
  summaryLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 16,
    marginBottom: 8,
  },
  summaryAmount: {
    color: '#fff',
    fontSize: 36,
    fontWeight: '700',
    marginBottom: 24,
  },
  summaryFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  summaryFooterItem: {
    flex: 1,
  },
  summaryFooterLabel: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
  },
  summaryFooterValue: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    marginTop: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    width: width / 2 - 24,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#2D3748',
    marginVertical: 8,
  },
  statLabel: {
    fontSize: 14,
    color: '#718096',
  },
});