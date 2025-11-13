const express = require ("express");
const cors = require ("cors");

const app = express();


app.use(cors());
app.use(express.json());

// app.use(errorMiddleware);

const UserRoutes = require ('./features/User/UserRouter')
const ProductRoutes = require('./features/Product/ProductRoute')
const wishlistRoutes = require('./features/wishlist/wishlistRoute')
const cartRoutes = require('./features/Cart/CartRouter')
const checkoutRoutes =require('./features/Checkout/checkoutRoute');
const orderRoutes= require ('./features/Order/OrderRoute')
const addressRoute= require ('./features/Address/AddressRouter')
const sizechartRoute= require ('./features/SizeChart/sizechartRouter')


// routerl
app.use('/api/user',UserRoutes)
app.use('/api/product',ProductRoutes)
app.use('/api/wishlist',wishlistRoutes)
app.use('/api/cart',cartRoutes)
app.use('/api/checkout',checkoutRoutes)
app.use('/api/order',orderRoutes)
app.use('/api/address',addressRoute)
app.use('/api/sizechart',sizechartRoute)





module.exports = app;