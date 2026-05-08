const { YoutubeTranscript } = require("youtube-transcript");

const getVideoId = (url) => {
  const match = url.match(/[?&]v=([^&]+)/);
  return match ? match[1] : null;
};

const getTranscript = async (url) => {
  try {
    const videoId = getVideoId(url);
    if (!videoId) throw new Error("Invalid Youtube URL");

    const transcript = await YoutubeTranscript.fetchTranscript(videoId, {
      lang: "en",
    });

    const fullText = transcript.map((subpart) => subpart.text).join(" ");
    return { transcript: fullText, videoId };
  } catch (error) {
    console.error(`Error fetching transcript: ${error}`);
    throw error;
  }
};

module.exports = { getVideoId, getTranscript };
