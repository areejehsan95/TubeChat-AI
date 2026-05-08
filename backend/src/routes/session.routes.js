const express = require("express");
const {
  listSessionsController,
  getSessionChatsController,
} = require("../controllers/session.controller");

const sessionRoutes = express.Router();

sessionRoutes.get("/sessions", listSessionsController);

sessionRoutes.get("/sessions/:id/chats", getSessionChatsController);

module.exports = { sessionRoutes };
