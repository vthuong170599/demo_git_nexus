const { v4: uuidv4 } = require("uuid");
const User = require("../models/User");

// In-memory store (thay bằng DB thật trong production)
const store = new Map();

class UserRepository {
  create(data) {
    const user = new User({ id: uuidv4(), ...data });
    store.set(user.id, user);
    return user;
  }

  findById(id) {
    return store.get(id) || null;
  }

  findByEmail(email) {
    return [...store.values()].find((u) => u.email === email) || null;
  }

  update(id, data) {
    const user = store.get(id);
    if (!user) return null;
    Object.assign(user, data);
    return user;
  }

  delete(id) {
    return store.delete(id);
  }

  findAll({ role } = {}) {
    const users = [...store.values()];
    return role ? users.filter((u) => u.role === role) : users;
  }
}

module.exports = new UserRepository();
