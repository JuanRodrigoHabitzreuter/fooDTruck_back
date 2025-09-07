const express = require("express");
const ProductController = require("../Controllers/productController");
const authenticate = require("../Middleware/authenticate");
const authorize = require("../Middleware/authorize");

const productController = new ProductController();
const router = express.Router();

// Rotas públicas
router.get("/products", productController.getAllProducts.bind(productController));
router.get("/products/:id", productController.getProductById.bind(productController));

// Rotas protegidas
router.post("/products", authenticate, authorize(0, 1), productController.createProduct.bind(productController));
router.put("/products/:id", authenticate, authorize(0, 1), productController.updateProduct.bind(productController));
router.delete("/products/:id", authenticate, authorize(0), productController.deleteProduct.bind(productController));

module.exports = router;
