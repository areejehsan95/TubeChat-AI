const {
  createSessionRecord,
  getSessionById,
  listSessions,
} = require("../repositories/session.repository");
const { supabase } = require("../clients/supabase.client");
const { env } = require("../config/env");

const createSession = async ({ videoId, title = "New Chat" }) => {
  const record = await createSessionRecord({ videoId, title });
  return record;
};

const getAllSessions = async () => {
  return listSessions();
};

const getSession = async (sessionId) => {
  return getSessionById(sessionId);
};

const getChatsBySessionId = async (sessionId) => {
  const { data, error } = await supabase
    .from(env.TABLE_NAME)
    .select("id, content, metadata")
    .contains("metadata", { sessionId });

  if (error) {
    throw error;
  }

  return data || [];
};

module.exports = {
  createSession,
  getAllSessions,
  getSession,
  getChatsBySessionId,
};
