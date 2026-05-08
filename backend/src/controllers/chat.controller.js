const { answerQuestion } = require("../services/chat.service");
const { getVideoId } = require("../integrations/youtube-scrapper");
const { processVideo } = require("../services/transcript.service");

const askQuestionController = async (req, res) => {
  try {
    const { question, videoUrl } = req.body;
    if (!question) {
      return res.status(400).json({ error: "Question is required" });
    }
    if (!videoUrl) {
      return res.status(400).json({ error: "Video URL is required" });
    }

    const videoId = getVideoId(videoUrl);
    const result = await answerQuestion(question, videoId);
    return res.json(result);
  } catch (error) {
    console.error("Error answering question:", error);
    return res.status(500).json({ error: error.message });
  }
};

const processVideoController = async (req, res) => {
  try {
    const { videoUrl, isNewSession = false } = req.body;
    if (!videoUrl) {
      return res.status(400).json({ error: "Video URL is required" });
    }

    const result = await processVideo(videoUrl, isNewSession);
    return res.json(result);
  } catch (error) {
    console.error("Error processing video:", error);
    return res.status(500).json({ error: error.message });
  }
};

module.exports = { askQuestionController, processVideoController };
