const express = require("express");
const router = express.Router();
const agentController = require("./../controllers/agentController");
const authController = require("./../controllers/authController");

router.use(authController.protect);

router.route("/chat").post(agentController.handleAgent);

module.exports = router;
