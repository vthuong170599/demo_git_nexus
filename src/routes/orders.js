const express = require("express");
const router = express.Router();
const orderController = require("../controllers/OrderController");
const { authenticate, requireAdmin } = require("../middleware/auth");

router.post("/",    authenticate,             orderController.create.bind(orderController));
router.get("/me",   authenticate,             orderController.myOrders.bind(orderController));
router.get("/",     authenticate, requireAdmin, orderController.list.bind(orderController));
router.get("/:id",  authenticate,             orderController.getById.bind(orderController));
router.patch("/:id/status", authenticate, requireAdmin, orderController.updateStatus.bind(orderController));

module.exports = router;
