// Services/saleService.js
const SaleRepository = require("../Repositories/saleRepository");
const { Op } = require("sequelize");

class SaleService {
  constructor() {
    this.repository = new SaleRepository();
    this.allowedPaymentMethods = ["pix", "cartão de crédito", "cartão de débito", "dinheiro"];
  }

  validationError = (message) => ({ name: "ValidationError", message, status: 400 });
  notFoundError = (message) => ({ name: "NotFoundError", message, status: 404 });

  validateSaleData = (sale) => {
    if (!sale) throw this.validationError("Dados da venda são obrigatórios");

    if (!sale.customer || sale.customer.trim() === "") {
      throw this.validationError("Nome do cliente é obrigatório");
    }

    if (!sale.order_items || !Array.isArray(sale.order_items) || sale.order_items.length === 0) {
      throw this.validationError("Pedido deve conter pelo menos um item");
    }

    sale.order_items.forEach((item, i) => {
      if (!item.item || item.item.trim() === "") {
        throw this.validationError(`Item ${i + 1}: nome do produto é obrigatório`);
      }
      if (!Number.isInteger(item.qtd) || item.qtd <= 0) {
        throw this.validationError(`Item ${i + 1}: quantidade inválida`);
      }
      if (typeof item.price !== "number" || item.price <= 0) {
        throw this.validationError(`Item ${i + 1}: preço inválido`);
      }
    });

    if (!sale.payment_method || !this.allowedPaymentMethods.includes(sale.payment_method)) {
      throw this.validationError("Método de pagamento válido é obrigatório");
    }

    if (!sale.userId) {
      throw this.validationError("Usuário é obrigatório");
    }

    return true;
  };

  validateSaleId = (id) => {
    if (!id || isNaN(parseInt(id)))
      throw this.validationError("ID de venda válido é obrigatório");
  };

  ensureSaleExists = async (id) => {
    const sale = await this.repository.findById(id);
    if (!sale || !sale.active) throw this.notFoundError(`Venda com ID ${id} não encontrada`);
    return sale;
  };

  getAllSales = async (filters = {}, page = 1, limit = 10) => {
    const where = { active: true };
    if (filters.customer) where.customer = { [Op.like]: `%${filters.customer}%` };
    if (filters.paid !== undefined) where.paid = filters.paid;
    if (filters.payment_method) where.payment_method = filters.payment_method;
    if (filters.startDate || filters.endDate) {
      where.date = {};
      if (filters.startDate) where.date[Op.gte] = new Date(filters.startDate);
      if (filters.endDate) where.date[Op.lte] = new Date(filters.endDate);
    }
    return this.repository.findAllWithPagination(where, page, limit);
  };

  getSaleById = async (id) => {
    this.validateSaleId(id);
    return this.ensureSaleExists(id);
  };

  createSale = async (saleData) => {
    try {
      console.log("🟡 [Service] createSale - recebido:", saleData);
      this.validateSaleData(saleData);

      // Não geramos order_code aqui: o Model tem hook beforeValidate que o faz.
      const created = await this.repository.create(saleData);
      console.log("✅ [Service] createSale - criado:", created.order_code);
      return created;
    } catch (error) {
      console.error("❌ [Service] Erro:", error);
      // se for erro de validação do repo/Sequelize, deixe passar (já tem name)
      if (!error.name) error.name = "ServiceError";
      throw error;
    }
  };

  updateSale = async (id, saleData) => {
    try {
      this.validateSaleId(id);
      await this.ensureSaleExists(id);
      return this.repository.update(id, saleData);
    } catch (error) {
      console.error("❌ [Service] updateSale erro:", error);
      if (!error.name) error.name = "ServiceError";
      throw error;
    }
  };

  deleteSale = async (id) => {
    try {
      this.validateSaleId(id);
      await this.ensureSaleExists(id);
      return this.repository.delete(id);
    } catch (error) {
      console.error("❌ [Service] deleteSale erro:", error);
      if (!error.name) error.name = "ServiceError";
      throw error;
    }
  };

  markAsPaid = async (id) => {
    try {
      this.validateSaleId(id);
      await this.ensureSaleExists(id);
      return this.repository.update(id, { paid: true });
    } catch (error) {
      console.error("❌ [Service] markAsPaid erro:", error);
      if (!error.name) error.name = "ServiceError";
      throw error;
    }
  };

  markAsPending = async (id) => {
    try {
      this.validateSaleId(id);
      await this.ensureSaleExists(id);
      return this.repository.update(id, { paid: false });
    } catch (error) {
      console.error("❌ [Service] markAsPending erro:", error);
      if (!error.name) error.name = "ServiceError";
      throw error;
    }
  };

  getSalesByPaymentStatus = async (paid, page = 1, limit = 10) => {
    const where = { active: true, paid };
    return this.repository.findAllWithPagination(where, page, limit);
  };
}

module.exports = SaleService;
