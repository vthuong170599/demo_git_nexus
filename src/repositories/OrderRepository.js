const { v4: uuidv4 } = require("uuid");
const Order = require("../models/Order");

const store = new Map();

class OrderRepository {
  create({ user, items }) {
    const order = new Order({ id: uuidv4(), user, items });
    store.set(order.id, order);
    return order;
  }

  findById(id) {
    return store.get(id) || null;
  }

  findByUser(userId) {
    return [...store.values()].filter((o) => o.user.id === userId);
  }

  findAll({ status } = {}) {
    const orders = [...store.values()];
    return status ? orders.filter((o) => o.status === status) : orders;
  }

  save(order) {
    store.set(order.id, order);
    return order;
  }
}

module.exports = new OrderRepository();
