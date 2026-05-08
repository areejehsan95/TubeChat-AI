const { supabase } = require("../clients/supabase.client");
const { env } = require("../config/env");

const createSessionRecord = async ({ title, videoId }) => {
  const { data, error } = await supabase
    .from(env.SESSIONS_TABLE_NAME)
    .insert({
      video_id: videoId,
      title: title,
    })
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return data;
};

const getSessionById = async (id) => {
  const { data, error } = await supabase
    .from(env.SESSIONS_TABLE_NAME)
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data;
};

const listSessions = async () => {
  const { data, error } = await supabase
    .from(env.SESSIONS_TABLE_NAME)
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return data || [];
};

module.exports = {
  createSessionRecord,
  getSessionById,
  listSessions,
};
