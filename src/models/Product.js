class Product {
  constructor({ id, name, price, stock, category, createdAt = new Date() }) {
    this.id = id;
    this.name = name;
    this.price = price;
    this.stock = stock;
    this.category = category;
    this.createdAt = createdAt;
  }

  isInStock(quantity = 1) {
    return this.stock >= quantity;
  }

  applyDiscount(percent) {
    if (percent < 0 || percent > 100) throw new Error("Invalid discount");
    return parseFloat((this.price * (1 - percent / 100)).toFixed(2));
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      price: this.price,
      stock: this.stock,
      category: this.category,
    };
  }
}

module.exports = Product;
