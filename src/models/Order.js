const VALID_STATUSES = ["pending", "confirmed", "shipped", "cancelled"];

class Order {
  constructor({ id, user, items, status = "pending", createdAt = new Date() }) {
    this.id = id;
    this.user = user;       // User instance
    this.items = items;     // [{ product, quantity, unitPrice }]
    this.status = status;
    this.createdAt = createdAt;
    this.updatedAt = createdAt;
  }

  get total() {
    return parseFloat(
      this.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0).toFixed(2)
    );
  }

  canTransitionTo(newStatus) {
    const transitions = {
      pending:   ["confirmed", "cancelled"],
      confirmed: ["shipped", "cancelled"],
      shipped:   [],
      cancelled: [],
    };
    return transitions[this.status]?.includes(newStatus) ?? false;
  }

  updateStatus(newStatus) {
    if (!VALID_STATUSES.includes(newStatus)) throw new Error(`Invalid status: ${newStatus}`);
    if (!this.canTransitionTo(newStatus)) {
      throw new Error(`Cannot transition from ${this.status} to ${newStatus}`);
    }
    this.status = newStatus;
    this.updatedAt = new Date();
  }

  toJSON() {
    return {
      id: this.id,
      user: this.user.toJSON(),
      items: this.items.map((i) => ({
        product: i.product.toJSON(),
        quantity: i.quantity,
        unitPrice: i.unitPrice,
      })),
      status: this.status,
      total: this.total,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}

module.exports = Order;
