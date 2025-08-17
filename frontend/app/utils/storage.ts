// utils/storage.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Save token to AsyncStorage
 * @param token - JWT token string
 */
export const saveToken = async (token: string) => {
  try {
    await AsyncStorage.setItem('token', token);
    console.log('Token saved successfully');
  } catch (err) {
    console.error('Error saving token:', err);
  }
};

/**
 * Get token from AsyncStorage
 * @returns token string or null
 */
export const getToken = async (): Promise<string | null> => {
  try {
    const token = await AsyncStorage.getItem('token');
    console.log('Token loaded:', token);
    return token;
  } catch (err) {
    console.error('Error loading token:', err);
    return null;
  }
};

/**
 * Default export to remove Expo Router warning
 */
const Storage = { saveToken, getToken };
export default Storage;
