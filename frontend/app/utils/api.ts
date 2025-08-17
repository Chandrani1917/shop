// api.ts
import axios from 'axios';
export const api = axios.create({
  baseURL: 'http://10.0.2.2:5000', // Android emulator
  headers: { 'Content-Type': 'application/json' }
});


export default api; // এটা দিতে পারেন, তাহলে import default কাজ করবে
