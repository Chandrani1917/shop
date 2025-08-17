const express = require('express');
const app = express();
const dotenv = require('dotenv');
const passport = require ('passport')

dotenv.config();
require('./config/db'); // DB connect korchi
require('./middleware/passport-config')

app.use(express.json()); // ✅ Body parse করতে হবে



const cors = require('cors');

const corsOptions = {
  origin: ['http://localhost:19006', 'http://localhost:3000'], // Web dev URLs
  methods: ['GET','POST','PUT','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type','Authorization'],
  credentials: true,
};

app.use(cors(corsOptions));


const userRouters = require('./routes/userRoutes');
const supplierRoutes = require('./routes/supplierRoutes')
const purchaseRoutes = require ('./routes/purchaseRoutes')
const productsRoutes = require ('./routes/productsRoutes')
const priceCompareRoutes = require ('./routes/priceCompareRoutes')

app.use('/user', userRouters);
app.use('/supplier',supplierRoutes)
app.use('/purchase',purchaseRoutes )
app.use('/product', productsRoutes)
app.use('/price',priceCompareRoutes)
app.use(passport.initialize () ) // passport initialize korchi



const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});




