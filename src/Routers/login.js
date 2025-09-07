const express = require("express");
const LoginController = require("../Controllers/loginController");

const router = express.Router();
const loginController = new LoginController();

// POST /api/login
router.post("/", (req, res) => loginController.login(req, res));

module.exports = router;
