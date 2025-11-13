const express = require('express');
const CartController = require('./CartController');
const router = express.Router();
const jwtVerify = require("../../Middleware/jwtMiddleware");


router.post('/add',jwtVerify(['user']),CartController.addToCart);
router.get('/viewcart/:userId',jwtVerify(['user']),CartController.getCartByUserId);
router.delete('/remove',jwtVerify(['user']),CartController.removeFromCart);
router.patch('/update',jwtVerify(['user']),CartController.updateCartItemQuantity);
router.delete('/clear/:userId',jwtVerify(['user']),CartController.clearCart);




module.exports = router;