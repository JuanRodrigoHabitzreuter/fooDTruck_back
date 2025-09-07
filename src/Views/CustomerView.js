const readline = require("readline");
const CustomerController = require("../Controllers/CustomerController");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const customerController = new CustomerController();

rl.question("Informe seu nome completo: ", (name) => {
  try {
    const user = customerController.createCustomer(name);
    console.log(customerController.greetCustomer(user));
  } catch (erro) {
    console.error("Erro:", erro.message);
  } finally {
    rl.close();
  }
});

