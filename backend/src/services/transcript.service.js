const { openai } = require("../clients/openai.client");
const { env } = require("../config/env");
const {
  checkExistingTranscript,
  insertChunksOfTranscript,
} = require("../repositories/documents.repository");
const { getTranscript } = require("../integrations/youtube-scrapper");
const { createSession } = require("./session.service");

const createEmbedding = async (text) => {
  const response = await openai.embeddings.create({
    model: env.EMBEDDING_MODEL,
    input: text,
    // dimensions: 768, // Force the output to 1536 bcs in DB embedding vector size set to 1536 already
    // default dimensions is 3072
  });
  return response.data[0]?.embedding;
};

const splitIntoChunks = (text, chunkSize = 500) => {
  const chunks = [];
  const words = text.split(" ");
  for (let i = 0; i < words.length; i += chunkSize) {
    const chunk = words.slice(i, i + chunkSize).join(" ");
    chunks.push(chunk);
  }
  return chunks;
};

const storeTranscript = async (transcript, videoId, sessionId) => {
  const chunks = splitIntoChunks(transcript);
  for (const chunk of chunks) {
    const embedding = await createEmbedding(chunk);
    await insertChunksOfTranscript({ chunk, videoId, sessionId, embedding });
  }
  return true;
};

const processVideo = async (videoUrl, isNewSession) => {
  const { transcript, videoId } = await getTranscript(videoUrl);
  let sessionId = null;
  if (isNewSession) {
    // Create a session record tied to this video
    const session = await createSession({
      videoId,
    });
    sessionId = session.id;
  }

  const found = await checkExistingTranscript(videoId);
  if (!found) {
    await storeTranscript(transcript, videoId, sessionId);
  }

  return {
    message: "Video processed successfully",
    sessionId,
    videoId,
  };
};

module.exports = {
  createEmbedding,
  processVideo,
};
