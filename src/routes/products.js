const express = require("express");
const router = express.Router();
const productController = require("../controllers/ProductController");
const { authenticate, requireAdmin } = require("../middleware/auth");

router.get("/",                           productController.list.bind(productController));
router.get("/:id",                        productController.getById.bind(productController));
router.post("/",  authenticate, requireAdmin, productController.create.bind(productController));
router.put("/:id", authenticate, requireAdmin, productController.update.bind(productController));
router.delete("/:id", authenticate, requireAdmin, productController.delete.bind(productController));

module.exports = router;
