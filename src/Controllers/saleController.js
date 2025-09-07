// Controllers/saleController.js
const SaleService = require("../Services/saleService");
const service = new SaleService();
const Sequelize  = require("sequelize");


const sequelize = new Sequelize('db_name', 'user', 'pass', {
  host: 'localhost',
  dialect: 'mysql', // ou postgres
});

module.exports = sequelize;

class SaleController {
  handleError = (res, error, origin = "Controller") => {
    console.error(`❌ [${origin}] Error details:`, error);

    if (error.name === "SequelizeValidationError") {
      const errors = error.errors?.map((err) => ({
        field: err.path,
        message: err.message,
        value: err.value,
      })) || [];

      return res.status(400).json({
        success: false,
        message: "Dados inválidos",
        errors,
        receivedData: error.receivedData || null,
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({ success: false, message: error.message });
    }

    if (error.name === "NotFoundError") {
      return res.status(404).json({ success: false, message: error.message });
    }

    return res.status(500).json({
      success: false,
      message: error.message || "Erro interno do servidor",
      errorDetails: process.env.NODE_ENV === "development" ? error.stack : undefined,
    });
  };

  getAllSales = async (req, res) => {
    try {
      const {
        page = 1,
        limit = 10,
        customer,
        startDate,
        endDate,
        paid,
        payment_method,
      } = req.query;
      const filters = {
        customer,
        startDate,
        endDate,
        paid: paid !== undefined ? paid === "true" : undefined,
        payment_method,
      };
      console.log("📥 [Controller] getAllSales - filtros:", filters);
      const sales = await service.getAllSales(filters, parseInt(page), parseInt(limit));
      res.status(200).json({ success: true, data: sales.data, pagination: sales.pagination });
    } catch (error) {
      this.handleError(res, error, "Controller/getAllSales");
    }
  };

  getSaleById = async (req, res) => {
    try {
      console.log("📥 [Controller] getSaleById:", req.params.id);
      const sale = await service.getSaleById(req.params.id);
      res.status(200).json({ success: true, data: sale });
    } catch (error) {
      this.handleError(res, error, "Controller/getSaleById");
    }
  };

 createSale = async (req, res) => {
  try {
    console.log("📥 [Controller] createSale - body:", req.body);

    const { customer, order_items, payment_method } = req.body;
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: "Usuário não autenticado" });
    }

    const saleData = {
      customer,
      order_items,
      payment_method,
      userId,
      date: new Date(), // sempre a data atual
      // ❌ order_code NÃO vem do usuário
    };

    console.log("➡️ [Controller] Enviando para Service:", saleData);

    const sale = await service.createSale(saleData);

    console.log("✅ [Controller] Venda criada com order_code:", sale.order_code);

    res.status(201).json({
      success: true,
      message: "Venda criada com sucesso",
      data: sale,
     
    });
  } catch (error) {
    this.handleError(res, error);
  }
};


  updateSale = async (req, res) => {
    try {
      console.log("📥 [Controller] updateSale - id:", req.params.id);
      const saleData = req.body;
      const sale = await service.updateSale(req.params.id, saleData);
      res.status(200).json({ success: true, message: "Venda atualizada com sucesso", data: sale });
    } catch (error) {
      this.handleError(res, error, "Controller/updateSale");
    }
  };

  deleteSale = async (req, res) => {
    try {
      console.log("📥 [Controller] deleteSale - id:", req.params.id);
      const sale = await service.deleteSale(req.params.id);
      res.status(200).json({ success: true, message: "Venda excluída com sucesso", data: sale });
    } catch (error) {
      this.handleError(res, error, "Controller/deleteSale");
    }
  };

  markAsPaid = async (req, res) => {
    try {
      console.log("📥 [Controller] markAsPaid - id:", req.params.id);
      const sale = await service.markAsPaid(req.params.id);
      res.status(200).json({ success: true, message: "Venda marcada como paga", data: sale });
    } catch (error) {
      this.handleError(res, error, "Controller/markAsPaid");
    }
  };

  markAsPending = async (req, res) => {
    try {
      console.log("📥 [Controller] markAsPending - id:", req.params.id);
      const sale = await service.markAsPending(req.params.id);
      res.status(200).json({ success: true, message: "Venda marcada como pendente", data: sale });
    } catch (error) {
      this.handleError(res, error, "Controller/markAsPending");
    }
  };

  getSalesByPaymentStatus = async (req, res) => {
    try {
      const { status } = req.params;
      const { page = 1, limit = 10 } = req.query;
      console.log("📥 [Controller] getSalesByPaymentStatus - status:", status);

      if (!["paid", "pending"].includes(status)) {
        return res.status(400).json({ success: false, message: 'Status deve ser "paid" ou "pending"' });
      }

      const sales = await service.getSalesByPaymentStatus(status === "paid", parseInt(page), parseInt(limit));
      res.status(200).json({ success: true, data: sales.data, pagination: sales.pagination });
    } catch (error) {
      this.handleError(res, error, "Controller/getSalesByPaymentStatus");
    }
  };
}

module.exports = SaleController;
