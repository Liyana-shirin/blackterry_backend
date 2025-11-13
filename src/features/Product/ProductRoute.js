const express = require("express");
const router = express.Router();
const ProductController = require("./ProductController");
const multerMiddleware =require('../../Middleware/MulterMiddleware')
const jwtVerify = require ('../../Middleware/jwtMiddleware')

router.get("/getallProducts",ProductController.getAllProducts);
router.post("/createproduct", multerMiddleware .upload.array("images",5), ProductController.addProduct);
router.patch("/:id",jwtVerify,ProductController.updateProduct);
router.delete("/:id",jwtVerify(["admin"]),ProductController.deleteProduct);
router.get("/:id",ProductController.getProductsById);



 module.exports = router;

