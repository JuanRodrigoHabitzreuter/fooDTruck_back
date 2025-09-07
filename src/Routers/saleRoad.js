const express = require("express");
const SaleController = require("../Controllers/saleController.js");
const authenticate = require("../Middleware/authenticate.js");
const authorize = require("../Middleware/authorize.js");

const saleController = new SaleController();
const router = express.Router();

// Rotas públicas usando arrow functions
router.get("/", (req, res) => saleController.getAllSales(req, res));
router.get("/:id", (req, res) => saleController.getSaleById(req, res));

// Rotas protegidas usando arrow functions
router.post("/", authenticate, authorize(0, 1), (req, res) => saleController.createSale(req, res));
router.put("/:id", authenticate, authorize(0, 1), (req, res) => saleController.updateSale(req, res));
router.delete("/:id", authenticate, authorize(0), (req, res) => saleController.deleteSale(req, res));

module.exports = router;
