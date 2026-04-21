import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://kdsrujeeopdtzolhqjus.supabase.co'
const supabaseKey = 'sb_publishable_VdBE-RvTDa5Tr1xDnf-qrg_LYyUZu3Y'

export const supabase = createClient(supabaseUrl, supabaseKey)