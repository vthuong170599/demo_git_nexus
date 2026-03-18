const express = require("express");
const router = express.Router();
const userController = require("../controllers/UserController");
const { authenticate, requireAdmin } = require("../middleware/auth");

router.post("/",                          userController.create.bind(userController));
router.get("/",   authenticate, requireAdmin, userController.list.bind(userController));
router.get("/:id", authenticate,          userController.getById.bind(userController));
router.put("/:id", authenticate,          userController.update.bind(userController));
router.delete("/:id", authenticate, requireAdmin, userController.delete.bind(userController));

module.exports = router;
