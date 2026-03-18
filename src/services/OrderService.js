const orderRepository = require("../repositories/OrderRepository");
const userService = require("./UserService");
const productService = require("./ProductService");
const { validateOrderItems } = require("../utils/validator");
const logger = require("../utils/logger");

class OrderService {
  async createOrder({ userId, items }) {
    // 1. Xác thực đầu vào
    validateOrderItems(items);

    // 2. Kiểm tra user tồn tại
    const user = userService.getUserById(userId);

    // 3. Kiểm tra từng sản phẩm & reserve stock
    const orderItems = [];
    const reserved = [];

    try {
      for (const item of items) {
        const product = productService.getProductById(item.productId);
        productService.reserveStock(product.id, item.quantity);
        reserved.push({ id: product.id, quantity: item.quantity });
        orderItems.push({ product, quantity: item.quantity, unitPrice: product.price });
      }
    } catch (err) {
      // Rollback: giải phóng stock đã reserve
      for (const r of reserved) productService.releaseStock(r.id, r.quantity);
      throw err;
    }

    // 4. Tạo order
    const order = orderRepository.create({ user, items: orderItems });
    logger.info("Order created", { orderId: order.id, userId, total: order.total });
    return order;
  }

  getOrderById(id) {
    const order = orderRepository.findById(id);
    if (!order) throw Object.assign(new Error(`Order not found: ${id}`), { statusCode: 404 });
    return order;
  }

  updateStatus(id, newStatus) {
    const order = this.getOrderById(id);
    order.updateStatus(newStatus); // throws nếu transition không hợp lệ
    orderRepository.save(order);

    // Nếu cancel → trả lại stock
    if (newStatus === "cancelled") {
      for (const item of order.items) {
        productService.releaseStock(item.product.id, item.quantity);
      }
    }

    logger.info("Order status updated", { orderId: id, newStatus });
    return order;
  }

  getUserOrders(userId) {
    userService.getUserById(userId); // validate user exists
    return orderRepository.findByUser(userId);
  }

  listOrders(filters = {}) {
    return orderRepository.findAll(filters);
  }
}

module.exports = new OrderService();
