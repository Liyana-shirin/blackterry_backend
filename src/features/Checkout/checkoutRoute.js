const express = require ('express')
const checkoutController = require ('./checkoutController')
const jwtVerify = require('../../Middleware/jwtMiddleware')
const router = express.Router();


router
.route('/')
.post(jwtVerify(['user']), checkoutController.createCheckout);


router
.route('/:id')
.get(jwtVerify(['user']),checkoutController.GetCheckOutById);

module.exports = router;