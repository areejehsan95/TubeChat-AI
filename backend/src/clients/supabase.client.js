const WebSocket = require("ws");
const { env } = require("../config/env");
const { createClient } = require("@supabase/supabase-js");

const supabase = createClient(env.SUPA_BASE_URL, env.SUPA_BASE_KEY, {
  realtime: { transport: WebSocket },
});

module.exports = { supabase };
