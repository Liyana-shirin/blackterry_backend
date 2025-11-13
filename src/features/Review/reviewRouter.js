
const express = require('express');
const router = express.Router();
const ReviewController = require('./reviewController')
const multerMiddleware =require('../../Middleware/MulterMiddleware')
const jwtVerify=require('../../Middleware/jwtMiddleware')



router
.route('/')
.get(jwtVerify(['admin']), ReviewController.getAllReviews)
.post(jwtVerify(['user']),multerMiddleware.upload.single('image'), ReviewController.addReview);

router
.route('/:productId')
.get(ReviewController.getReviewsByProduct); 

module.exports = router;