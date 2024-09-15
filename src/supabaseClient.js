// src/supabaseClient.js
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_SERVICE_ROLE_KEY; // Use service role key for admin access

const supabase = createClient(supabaseUrl, supabaseAnonKey);

module.exports = supabase;
