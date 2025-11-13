
const express = require('express');
const router = express.Router();
const adminController = require('./adminController')
const verifyToken = require('../../Middleware/jwtMiddleware')


router.post('/register',adminController.register)
router.post('/login', adminController.login)


module.exports=router