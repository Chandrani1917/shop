import { View, Text, StyleSheet, Dimensions, Animated } from 'react-native';
import { BarChart, LineChart } from 'react-native-chart-kit';
import { useState, useEffect } from 'react';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

const screenWidth = Dimensions.get('window').width;

export default function PriceChart({ products }: any) {
  const [chartType, setChartType] = useState('bar');
  const [selectedIndex, setSelectedIndex] = useState(null);
  const fadeAnim = useState(new Animated.Value(0))[0];
  
  const recentProducts = products.slice(-6);
  
  const barData = {
    labels: recentProducts.map(p => p.productName.substring(0, 10) + (p.productName.length > 10 ? '...' : '')),
    datasets: [
      {
        data: recentProducts.map(p => p.price),
        colors: recentProducts.map((_, i) => 
          i === selectedIndex 
            ? (opacity = 1) => `rgba(134, 65, 244, ${opacity})`
            : (opacity = 1) => `rgba(108, 99, 255, ${opacity})`
        ),
      },
    ],
  };

  const lineData = {
    labels: recentProducts.map(p => p.productName.substring(0, 10) + (p.productName.length > 10 ? '...' : '')),
    datasets: [
      {
        data: recentProducts.map(p => p.price),
        color: (opacity = 1) => `rgba(108, 99, 255, ${opacity})`,
        strokeWidth: 2,
      },
    ],
  };

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <GestureHandlerRootView>
      <Animated.View style={[styles.chartContainer, { opacity: fadeAnim }]}>
        <View style={styles.chartHeader}>
          <Text style={styles.chartTitle}>Recent Purchases</Text>
          <View style={styles.chartToggle}>
            <TouchableOpacity 
              style={[styles.toggleButton, chartType === 'bar' && styles.activeToggle]}
              onPress={() => setChartType('bar')}
            >
              <Text style={[styles.toggleText, chartType === 'bar' && styles.activeToggleText]}>Bar</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.toggleButton, chartType === 'line' && styles.activeToggle]}
              onPress={() => setChartType('line')}
            >
              <Text style={[styles.toggleText, chartType === 'line' && styles.activeToggleText]}>Line</Text>
            </TouchableOpacity>
          </View>
        </View>

        {chartType === 'bar' ? (
          <BarChart
            data={barData}
            width={screenWidth - 32}
            height={220}
            yAxisLabel="৳"
            fromZero
            chartConfig={{
              backgroundColor: '#ffffff',
              backgroundGradientFrom: '#ffffff',
              backgroundGradientTo: '#ffffff',
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
              barPercentage: 0.5,
              propsForBackgroundLines: {
                strokeWidth: 1,
                stroke: '#EDF2F7',
              },
              propsForLabels: {
                fontSize: 10,
              },
            }}
            style={styles.chart}
            onDataPointClick={({ index }) => setSelectedIndex(index)}
          />
        ) : (
          <LineChart
            data={lineData}
            width={screenWidth - 32}
            height={220}
            yAxisLabel="৳"
            chartConfig={{
              backgroundColor: '#ffffff',
              backgroundGradientFrom: '#ffffff',
              backgroundGradientTo: '#ffffff',
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
              propsForBackgroundLines: {
                strokeWidth: 1,
                stroke: '#EDF2F7',
              },
              propsForLabels: {
                fontSize: 10,
              },
            }}
            bezier
            style={styles.chart}
          />
        )}

        {selectedIndex !== null && (
          <View style={styles.tooltip}>
            <Text style={styles.tooltipText}>
              {recentProducts[selectedIndex].productName}: ৳{recentProducts[selectedIndex].price}
            </Text>
          </View>
        )}
      </Animated.View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  chartContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2D3748',
  },
  chartToggle: {
    flexDirection: 'row',
    backgroundColor: '#EDF2F7',
    borderRadius: 8,
    padding: 2,
  },
  toggleButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  activeToggle: {
    backgroundColor: '#6C63FF',
  },
  toggleText: {
    fontSize: 14,
    color: '#4A5568',
  },
  activeToggleText: {
    color: '#fff',
    fontWeight: '600',
  },
  chart: {
    borderRadius: 12,
    marginTop: 8,
  },
  tooltip: {
    position: 'absolute',
    backgroundColor: '#6C63FF',
    padding: 8,
    borderRadius: 6,
    top: 50,
    left: screenWidth / 2 - 100,
    width: 200,
    alignItems: 'center',
  },
  tooltipText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});