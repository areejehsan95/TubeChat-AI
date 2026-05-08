const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../../.env") });

const env = {
  PORT: process.env.PORT || 3001,
  SUPA_BASE_URL: process.env.SUPA_BASE_URL,
  SUPA_BASE_KEY: process.env.SUPA_BASE_KEY,
  TABLE_NAME: "documents",
  SESSIONS_TABLE_NAME: "sessions",
  OLLAMA_BASE_URL: "http://localhost:11434/v1/",
  OLLAMA_API_KEY: "ollama",
  EMBEDDING_MODEL: "nomic-embed-text",
  CHAT_MODEL: "llama3.2",
};

module.exports = { env };
