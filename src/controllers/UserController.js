const userService = require("../services/UserService");

class UserController {
  create(req, res, next) {
    try {
      const user = userService.createUser(req.body);
      res.status(201).json({ success: true, data: user.toJSON() });
    } catch (err) { next(err); }
  }

  getById(req, res, next) {
    try {
      const user = userService.getUserById(req.params.id);
      res.json({ success: true, data: user.toJSON() });
    } catch (err) { next(err); }
  }

  update(req, res, next) {
    try {
      const user = userService.updateUser(req.params.id, req.body);
      res.json({ success: true, data: user.toJSON() });
    } catch (err) { next(err); }
  }

  delete(req, res, next) {
    try {
      userService.deleteUser(req.params.id);
      res.status(204).send();
    } catch (err) { next(err); }
  }

  list(req, res, next) {
    try {
      const users = userService.listUsers(req.query);
      res.json({ success: true, data: users.map((u) => u.toJSON()) });
    } catch (err) { next(err); }
  }
}

module.exports = new UserController();
