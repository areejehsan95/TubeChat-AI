const { getSessionById } = require("../repositories/session.repository");
const {
  getAllSessions,
  getChatsBySessionId,
} = require("../services/session.service");

const listSessionsController = async (req, res) => {
  try {
    const sessions = await getAllSessions();
    return res.json({ sessions });
  } catch (error) {
    console.error("Error listing sessions:", error);
    return res.status(500).json({ error: error.message });
  }
};

const getSessionChatsController = async (req, res) => {
  try {
    const { id } = req.params;
    const session = await getSessionById(id);
    if (!session) {
      return res.status(404).json({ error: "Session not found" });
    }

    const chats = await getChatsBySessionId(id);
    return res.json({ sessionId: id, chats });
  } catch (error) {
    console.error("Error getting session chats:", error);
    return res.status(500).json({ error: error.message });
  }
};

module.exports = {
  listSessionsController,
  getSessionChatsController,
};
