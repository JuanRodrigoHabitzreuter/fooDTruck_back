require('dotenv').config();
const Sale = require("../Models/sale");
const { Op } = require("sequelize");

class SaleRepository {
  constructor() {
    this.model = Sale;
  }

  // ---------- VALIDAÇÕES E AUXILIARES ----------
  findSaleOrThrow = async (id) => {
    const sale = await this.model.findByPk(id);
    if (!sale) throw new Error("Venda não encontrada");
    return sale;
  };

  handleSequelizeError = (error, defaultMessage) => {
    if (error.name === "SequelizeValidationError") {
      const validationErrors = error.errors.map((err) => ({
        field: err.path,
        message: err.message,
        value: err.value,
      }));
      throw new Error(`Erro de validação: ${JSON.stringify(validationErrors)}`);
    }
    console.error(defaultMessage, error);
    throw new Error(defaultMessage);
  };

  // ---------- CRUD ----------
  findById = async (id) => {
    try {
      return await this.model.findByPk(id);
    } catch (error) {
      throw new Error("Erro ao buscar venda por ID");
    }
  };

  create = async (saleData) => {
    try {
      return await this.model.create(saleData);
    } catch (error) {
      this.handleSequelizeError(error, "Erro ao criar venda");
    }
    console.log("✅ [Repository] Criado com order_code:", sale.order_code);
  };

  update = async (id, saleData) => {
    try {
      const sale = await this.findSaleOrThrow(id);
      return await sale.update(saleData);
    } catch (error) {
      this.handleSequelizeError(error, "Erro ao atualizar venda");
    }
  };

  delete = async (id) => {
    try {
      const sale = await this.findSaleOrThrow(id);
      return await sale.update({ active: false });
    } catch (error) {
      throw new Error("Erro ao excluir venda");
    }
  };

  restore = async (id) => {
    try {
      const sale = await this.findSaleOrThrow(id);
      return await sale.update({ active: true });
    } catch (error) {
      throw new Error("Erro ao restaurar venda");
    }
  };

  // ---------- CONSULTAS ESPECÍFICAS ----------
  findAllWithPagination = async (where = {}, page = 1, limit = 10) => {
    try {
      const offset = (page - 1) * limit;
      const { rows, count } = await this.model.findAndCountAll({
        where,
        limit,
        offset,
        order: [["date", "DESC"]],
      });
      return {
        data: rows,
        pagination: {
          total: count,
          page,
          pageSize: limit,
          totalPages: Math.ceil(count / limit),
        },
      };
    } catch (error) {
      throw new Error("Erro ao buscar vendas");
    }
  };

  findByDateRange = async (startDate, endDate) => {
    try {
      const whereClause = {
        active: true,
        date: {
          [Op.gte]: new Date(startDate),
          [Op.lte]: new Date(endDate),
        },
      };
      return this.findAllWithPagination(whereClause);
    } catch (error) {
      throw new Error("Erro ao buscar vendas por intervalo de datas");
    }
  };

  findByCustomer = async (customerName) => {
    try {
      const whereClause = {
        active: true,
        customer: { [Op.like]: `%${customerName}%` },
      };
      return await this.model.findAll({
        where: whereClause,
        order: [["date", "DESC"]],
      });
    } catch (error) {
      throw new Error("Erro ao buscar vendas por cliente");
    }
  };

  getSalesSummary = async () => {
    try {
      const totalSales = await this.model.count({ where: { active: true } });
      const totalRevenue = await this.model.sum("total_payable", {
        where: { active: true, paid: true },
      });
      const pendingSales = await this.model.count({
        where: { active: true, paid: false },
      });
      return { totalSales, totalRevenue: totalRevenue || 0, pendingSales };
    } catch (error) {
      throw new Error("Erro ao obter resumo de vendas");
    }
  };
  // No repository create method
async create(saleData) {
  try {
    console.log("Dados FINAIS no repository:", saleData);
    console.log("Order_code no repository:", saleData.order_code);
    
    const sale = await this.model.create(saleData);
    console.log("Venda criada com sucesso:", sale.order_code);
    return sale;
  } catch (error) {
    console.error("ERRO NO REPOSITORY:", error);
    this.handleSequelizeError(error);
  }
}
}

module.exports = SaleRepository;
