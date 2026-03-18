const orderService = require("../services/OrderService");

class OrderController {
  async create(req, res, next) {
    try {
      const order = await orderService.createOrder({
        userId: req.user.id,
        items: req.body.items,
      });
      res.status(201).json({ success: true, data: order.toJSON() });
    } catch (err) { next(err); }
  }

  getById(req, res, next) {
    try {
      const order = orderService.getOrderById(req.params.id);
      res.json({ success: true, data: order.toJSON() });
    } catch (err) { next(err); }
  }

  updateStatus(req, res, next) {
    try {
      const order = orderService.updateStatus(req.params.id, req.body.status);
      res.json({ success: true, data: order.toJSON() });
    } catch (err) { next(err); }
  }

  myOrders(req, res, next) {
    try {
      const orders = orderService.getUserOrders(req.user.id);
      res.json({ success: true, data: orders.map((o) => o.toJSON()) });
    } catch (err) { next(err); }
  }

  list(req, res, next) {
    try {
      const orders = orderService.listOrders(req.query);
      res.json({ success: true, data: orders.map((o) => o.toJSON()) });
    } catch (err) { next(err); }
  }
}

module.exports = new OrderController();
