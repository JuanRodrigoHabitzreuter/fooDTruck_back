const express = require("express");
const ReportController = require("../Controllers/reportController");
const authenticate = require("../Middleware/authenticate");
const authorize = require("../Middleware/authorize");

const reportController = new ReportController();
const router = express.Router();

// Relatórios protegidos apenas para admin ou gerente
router.get("/reports", authenticate, authorize(0, 1), reportController.getAllReports.bind(reportController));
router.get("/reports/:id", authenticate, authorize(0, 1), reportController.getReportById.bind(reportController));

module.exports = router;
