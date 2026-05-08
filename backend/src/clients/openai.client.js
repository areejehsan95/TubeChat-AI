const { OpenAI } = require("openai");
const { env } = require("../config/env");

const openai = new OpenAI({
  baseURL: env.OLLAMA_BASE_URL,
  apiKey: env.OLLAMA_API_KEY,
});

module.exports = { openai };
