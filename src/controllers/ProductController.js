const productService = require("../services/ProductService");

class ProductController {
  create(req, res, next) {
    try {
      const product = productService.createProduct(req.body);
      res.status(201).json({ success: true, data: product.toJSON() });
    } catch (err) { next(err); }
  }

  getById(req, res, next) {
    try {
      const product = productService.getProductById(req.params.id);
      res.json({ success: true, data: product.toJSON() });
    } catch (err) { next(err); }
  }

  update(req, res, next) {
    try {
      const product = productService.updateProduct(req.params.id, req.body);
      res.json({ success: true, data: product.toJSON() });
    } catch (err) { next(err); }
  }

  delete(req, res, next) {
    try {
      productService.deleteProduct(req.params.id);
      res.status(204).send();
    } catch (err) { next(err); }
  }

  list(req, res, next) {
    try {
      const products = productService.listProducts(req.query);
      res.json({ success: true, data: products.map((p) => p.toJSON()) });
    } catch (err) { next(err); }
  }
}

module.exports = new ProductController();
