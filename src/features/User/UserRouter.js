const express = require('express');
const router = express.Router();
const UserController = require('./UserController');

router.post('/register',UserController.register);
router.post('/login',UserController.login);
router.post('/verifyotp',UserController.verifyOTP);

 module.exports = router;