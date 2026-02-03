require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const db = require("./db");
const taskRoutes = require("./routes/tasks");
const authRoutes = require("./routes/auth");
const serverless = require("serverless-http");

const app = express();

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(express.json());

app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/tasks", taskRoutes);
app.use("/auth", authRoutes);

db.sequelize
  .sync({ alter: false })
  .then(() => console.log("MySQL connected"))
  .catch((err) => console.log(err));


module.exports.handler = serverless(app);

if (process.env.NODE_ENV !== "production") {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}
