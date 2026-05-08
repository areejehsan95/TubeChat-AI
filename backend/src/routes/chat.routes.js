const express = require("express");
const { processVideoController } = require("../controllers/chat.controller");
const { askQuestionController } = require("../controllers/chat.controller");

const chatRoutes = express.Router();

chatRoutes.post("/ask", askQuestionController);
chatRoutes.post("/process-video", processVideoController);

module.exports = { chatRoutes };
