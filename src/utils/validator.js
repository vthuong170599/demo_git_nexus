class ValidationError extends Error {
  constructor(field, message) {
    super(message);
    this.name = "ValidationError";
    this.field = field;
    this.statusCode = 400;
  }
}

function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!re.test(email)) throw new ValidationError("email", `Invalid email: ${email}`);
}

function validatePositive(value, field) {
  if (typeof value !== "number" || value <= 0)
    throw new ValidationError(field, `${field} must be a positive number`);
}

function validateNonEmpty(value, field) {
  if (!value || String(value).trim() === "")
    throw new ValidationError(field, `${field} cannot be empty`);
}

function validateEnum(value, allowed, field) {
  if (!allowed.includes(value))
    throw new ValidationError(field, `${field} must be one of: ${allowed.join(", ")}`);
}

function validateOrderItems(items) {
  if (!Array.isArray(items) || items.length === 0)
    throw new ValidationError("items", "Order must contain at least one item");
  items.forEach((item, i) => {
    validatePositive(item.quantity, `items[${i}].quantity`);
    if (!item.productId) throw new ValidationError(`items[${i}].productId`, "productId is required");
  });
}

module.exports = {
  ValidationError,
  validateEmail,
  validatePositive,
  validateNonEmpty,
  validateEnum,
  validateOrderItems,
};
