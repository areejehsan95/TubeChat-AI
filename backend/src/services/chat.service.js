const { openai } = require("../clients/openai.client");
const { env } = require("../config/env");
const { createEmbedding } = require("./transcript.service");
const { matchDocuments } = require("../repositories/documents.repository");

const searchSimilarContent = async (query, videoId, limit = 3) => {
  const questionVector = await createEmbedding(query);
  const data = await matchDocuments(questionVector, videoId, limit);
  return data;
};

const answerQuestion = async (question, videoId) => {
  const relevantChunks = await searchSimilarContent(question, videoId);
  const context = relevantChunks?.map((chunk) => chunk.content).join("\n\n");

  const response = await openai.responses.create({
    model: env.CHAT_MODEL,
    input: `Based on the following transcript from a YouTube video, please answer this question: ${question}   Transcript:${context}`,
    instructions: `Please provide a clear and concise answer based only on the information in the transcript. 
      Directly provide the answer using the transcript provided. If the information is sparse, summarize what is available without mentioning that the transcript is limited.
      Format your response using Markdown:
      get markdowns from this link {'https://www.coursera.org/resources/markdown-cheat-sheet?utm_medium=sem&utm_source=gg&utm_campaign=b2c_emea_x_multi_ftcof_career-academy_cx_dr_bau_gg_pmax_gc_ae_en_m_hyb_25-05_desktop&campaignid=22574522351&adgroupid=&device=c&keyword=&matchtype=&network=x&devicemodel=&creativeid=&assetgroupid=6593908834&targetid=&extensionid=&placement=&gad_source=1&gad_campaignid=22578287659&gbraid=0AAAAADdKX6b9_Iv1SQzja68rwT1MRurCY&gclid=Cj0KCQjwk_bPBhDXARIsACiq8R2x4K27dGZRDzBSHBwU853Y1Kp9zPqxCg1OkGYL7V9j2qGrHGBOYuoaAv2xEALw_wcB'}`,
  });

  return {
    answer: response.output_text,
    sources: relevantChunks?.map((chunk) => ({
      content: chunk.content.substring(0, 200) + "...",
      similarity: chunk.similarity,
    })),
  };
};

module.exports = { searchSimilarContent, answerQuestion };
