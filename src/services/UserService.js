const userRepository = require("../repositories/UserRepository");
const { validateEmail, validateNonEmpty, validateEnum } = require("../utils/validator");
const logger = require("../utils/logger");

class UserService {
  createUser({ name, email, role = "customer" }) {
    validateNonEmpty(name, "name");
    validateEmail(email);
    validateEnum(role, ["admin", "customer"], "role");

    if (userRepository.findByEmail(email)) {
      throw Object.assign(new Error(`Email already in use: ${email}`), { statusCode: 409 });
    }

    const user = userRepository.create({ name, email, role });
    logger.info("User created", { userId: user.id, email });
    return user;
  }

  getUserById(id) {
    const user = userRepository.findById(id);
    if (!user) throw Object.assign(new Error(`User not found: ${id}`), { statusCode: 404 });
    return user;
  }

  updateUser(id, data) {
    this.getUserById(id); // throws 404 if not found
    if (data.email) validateEmail(data.email);
    if (data.name) validateNonEmpty(data.name, "name");

    const user = userRepository.update(id, data);
    logger.info("User updated", { userId: id });
    return user;
  }

  deleteUser(id) {
    this.getUserById(id);
    userRepository.delete(id);
    logger.info("User deleted", { userId: id });
  }

  listUsers(filters = {}) {
    return userRepository.findAll(filters);
  }
}

module.exports = new UserService();
