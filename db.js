const { Sequelize } = require("sequelize");

const sequelize = new Sequelize(
  process.env.DB_NAME || "myAppDB",
  process.env.DB_USER || "root",
  process.env.DB_PASSWORD || "password",
  {
    host: process.env.DB_HOST || "127.0.0.1",
    dialect: "mysql",
    logging: false,
  },
);

const db = {};
db.Sequelize = Sequelize;
db.sequelize = sequelize;

db.User = require("./models/User")(sequelize);
db.Task = require("./models/Task")(sequelize);
db.Attachment = require("./models/Attachment")(sequelize);

// Associations
db.User.hasMany(db.Task, { foreignKey: "userId" });
db.Task.belongsTo(db.User, { foreignKey: "userId" });

db.Task.hasMany(db.Attachment, { foreignKey: "taskId" });
db.Attachment.belongsTo(db.Task, { foreignKey: "taskId" });

module.exports = db;
