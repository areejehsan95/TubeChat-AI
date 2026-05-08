const { supabase } = require("../clients/supabase.client");
const { env } = require("../config/env");

const checkExistingTranscript = async (videoId) => {
  const { data: existing, error: fetchError } = await supabase
    .from(env.TABLE_NAME)
    .select("id")
    .contains("metadata", { videoId })
    .limit(1);

  if (fetchError) throw fetchError;
  return existing.length > 0;
};

const insertChunksOfTranscript = async ({ chunk, videoId, embedding }) => {
  const { error } = await supabase.from(env.TABLE_NAME).insert({
    content: chunk,
    metadata: { videoId: videoId },
    embedding: embedding,
  });
  if (error) throw error;
};

const matchDocuments = async (questionVector, videoId, limit = 3) => {
  const { data, error } = await supabase.rpc("match_documents", {
    query_embedding: questionVector,
    filter_video_id: videoId,
    match_count: limit,
  });
  if (error) throw error;
  return data;
};

// const checkExistingTranscript = async (videoId) => {
//   const { data: existing, error: fetchError } = await supabase
//     .from(env.TABLE_NAME)
//     .select("id")
//     .contains("metadata", { videoId })
//     .limit(1);

//   if (fetchError) throw fetchError;
//   return existing.length > 0;
// };

module.exports = {
  checkExistingTranscript,
  insertChunksOfTranscript,
  matchDocuments,
};
