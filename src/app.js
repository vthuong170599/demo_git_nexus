const express = require("express");
const { errorHandler, notFound } = require("./middleware/errorHandler");

const app = express();

app.use(express.json());

// Health check
app.get("/health", (req, res) => res.json({ status: "ok", uptime: process.uptime() }));

// Routes
app.use("/api/users",    require("./routes/users"));
app.use("/api/products", require("./routes/products"));
app.use("/api/orders",   require("./routes/orders"));

// 404 & error handling
app.use(notFound);
app.use(errorHandler);

module.exports = app;
