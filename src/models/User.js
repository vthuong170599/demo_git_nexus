class User {
  constructor({ id, name, email, role = "customer", createdAt = new Date() }) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.role = role; // 'admin' | 'customer'
    this.createdAt = createdAt;
  }

  isAdmin() {
    return this.role === "admin";
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      email: this.email,
      role: this.role,
      createdAt: this.createdAt,
    };
  }
}

module.exports = User;
