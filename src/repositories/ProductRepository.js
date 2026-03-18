const { v4: uuidv4 } = require("uuid");
const Product = require("../models/Product");

const store = new Map();

class ProductRepository {
  create(data) {
    const product = new Product({ id: uuidv4(), ...data });
    store.set(product.id, product);
    return product;
  }

  findById(id) {
    return store.get(id) || null;
  }

  update(id, data) {
    const product = store.get(id);
    if (!product) return null;
    Object.assign(product, data);
    return product;
  }

  delete(id) {
    return store.delete(id);
  }

  findAll({ category } = {}) {
    const products = [...store.values()];
    return category ? products.filter((p) => p.category === category) : products;
  }

  adjustStock(id, delta) {
    const product = store.get(id);
    if (!product) return null;
    product.stock += delta;
    return product;
  }
}

module.exports = new ProductRepository();
