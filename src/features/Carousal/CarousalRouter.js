const express = require('express');
const router = express.Router();
const multerMiddleware = require('../../Middleware/MulterMiddleware');
const carouselController = require('./CarausalController');
const jwtVerify = require('../../Middleware/jwtMiddleware');

// Create new carousel
router.post( '/create',jwtVerify(['admin']),multerMiddleware.upload.single('image'), carouselController.createCarousel);

router.get('/', carouselController.getAllCarousels);

router.patch('/:id',jwtVerify(['admin']),multerMiddleware.upload.single('image'),carouselController.updateCarousel);

router.delete('/:id',jwtVerify(['admin']), carouselController.deleteCarousel);


module.exports = router;
