const express = require("express");
const UserController = require("../Controllers/userController");
const authenticate = require("../Middleware/authenticate");
const authorize = require("../Middleware/authorize");

const router = express.Router();
const userController = new UserController();

// Todas as rotas de usuário são protegidas usando arrow functions
router.post("/users", authenticate, authorize(0), (req, res) => userController.createUser(req, res));
router.get("/users", authenticate, authorize(0), (req, res) => userController.getAllUsers(req, res));
router.get("/users/:id", authenticate, (req, res) => userController.getUserById(req, res));
router.put("/users/:id", authenticate, (req, res) => userController.updateUser(req, res));
router.delete("/users/:id", authenticate, authorize(0), (req, res) => userController.deleteUser(req, res));

module.exports = router;
