const express = require("express");
const { engine } = require("express-handlebars"); 
const homeRoutes = require("./routes/homeRoutes");
const sequelize = require("./config/database");
const sessionMiddleware = require("./config/session");
const authRoutes = require('./routes/authRoutes')
require("./models/User");

const app = express();
const PORT = 3000;

// Template engine
app.engine("handlebars", engine());
app.set("view engine", "handlebars");

// Middlewares
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(sessionMiddleware);

// Static files
app.use(express.static("public"));

app.use("/", homeRoutes);

app.use("/", authRoutes);

sequelize.authenticate()
  .then(() => {
    console.log("Database connected successfully!");

    return sequelize.sync();
  })
  .then(() => {
    console.log("Models synchronized successfully!");

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Application startup error:", error);
  });