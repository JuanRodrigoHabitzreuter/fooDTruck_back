require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { initDB } = require('./database');

// Models
require('./src/Models/user');
require('./src/Models/sale');
//require('./src/Models/menu');
//require('./src/Models/product');

// Rotas
const saleRouter = require('./src/Routers/saleRoad');        // rotas de vendas
const userRouter = require('./src/Routers/userRoad');        // rotas de usuários
const loginRouter = require('./src/Routers/login');       // login
//const menuRouter = require('./src/Routers/menu');         // cardápio
//const productRouter = require('./src/Routers/products');  // produtos
//const reportRouter = require('./src/Routers/reports');    // relatórios

// Middlewares
const auth = require('./src/Middleware/authenticate');
const authorize = require('./src/Middleware/authorize');

const app = express();

// Middlewares globais
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

// ===================== ROTAS PÚBLICAS =====================
app.use('/api/sales', saleRouter);   // Pode ser pública ou exigir auth dentro do router
app.use('/api/user', userRouter);   // Normalmente exige autenticação
app.use('/api/login', loginRouter);  // Login não exige autenticação
//app.use('/api/menu', menuRouter);   
//app.use('/api/products', productRouter);  // Normalmente exige autenticação
//app.use('/api/sales', reportRouter);

// Endpoint de teste de notificação
app.post('/notify', (req, res) => {
  console.log('Notificação recebida:', req.body);
  res.json({ success: true, message: 'Backend recebeu a notificação' });
});

// ===================== INICIALIZAÇÃO DO SERVIDOR =====================
(async () => {
  try {
    await initDB();
    const PORT = process.env.PORT;
    app.listen(PORT, () => console.log(`🚀 Servidor rodando na porta ${PORT}`));
  } catch (err) {
    console.error('❌ Erro ao iniciar a aplicação:', err);
    process.exit(1);
  }
})();
