const productRepository = require("../repositories/ProductRepository");
const { validateNonEmpty, validatePositive } = require("../utils/validator");
const logger = require("../utils/logger");

class ProductService {
  createProduct({ name, price, stock, category }) {
    validateNonEmpty(name, "name");
    validatePositive(price, "price");
    validatePositive(stock, "stock");
    validateNonEmpty(category, "category");

    const product = productRepository.create({ name, price, stock, category });
    logger.info("Product created", { productId: product.id });
    return product;
  }

  getProductById(id) {
    const product = productRepository.findById(id);
    if (!product) throw Object.assign(new Error(`Product not found: ${id}`), { statusCode: 404 });
    return product;
  }

  updateProduct(id, data) {
    this.getProductById(id);
    if (data.price !== undefined) validatePositive(data.price, "price");
    if (data.stock !== undefined) validatePositive(data.stock, "stock");
    return productRepository.update(id, data);
  }

  deleteProduct(id) {
    this.getProductById(id);
    productRepository.delete(id);
    logger.info("Product deleted", { productId: id });
  }

  reserveStock(id, quantity) {
    const product = this.getProductById(id);
    if (!product.isInStock(quantity)) {
      throw Object.assign(
        new Error(`Insufficient stock for product ${id}. Available: ${product.stock}`),
        { statusCode: 422 }
      );
    }
    productRepository.adjustStock(id, -quantity);
    logger.info("Stock reserved", { productId: id, quantity });
    return productRepository.findById(id);
  }

  releaseStock(id, quantity) {
    productRepository.adjustStock(id, quantity);
    logger.info("Stock released", { productId: id, quantity });
  }

  listProducts(filters = {}) {
    return productRepository.findAll(filters);
  }
}

module.exports = new ProductService();
