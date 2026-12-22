import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

/** .env.local 이 아직 없으면 null — 화면에서 설정 안내를 보여 준다 */
export const supabase = url && anonKey ? createClient(url, anonKey) : null
