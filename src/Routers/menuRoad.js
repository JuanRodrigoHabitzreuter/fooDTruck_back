const express = require("express");
const MenuController = require("../Controllers/menuController");
const authenticate = require("../Middleware/authenticate");
const authorize = require("../Middleware/authorize");

const menuController = new MenuController();
const router = express.Router();

// Rotas públicas
router.get("/menu", menuController.getAllMenus.bind(menuController));
router.get("/menu/:id", menuController.getMenuById.bind(menuController));

// Rotas protegidas
router.post("/menu", authenticate, authorize(0, 1), menuController.createMenu.bind(menuController));
router.put("/menu/:id", authenticate, authorize(0, 1), menuController.updateMenu.bind(menuController));
router.delete("/menu/:id", authenticate, authorize(0), menuController.deleteMenu.bind(menuController));

module.exports = router;
