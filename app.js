const express = require("express");
const app = express();
const globalErrorController = require("./controllers/errorController");
const userRoutes = require("./routes/userRoutes");
const agentRoutes = require("./routes/agentRoutes");
//body parser
app.use(express.json());

//mounted routes
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/ai/agent", agentRoutes);

app.use(globalErrorController);
module.exports = app;
