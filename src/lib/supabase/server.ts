import 'server-only'

import { createClient } from '@supabase/supabase-js'
import { Database } from '@/types/database'

export const createSupabaseServerClient = () => {
  const url = process.env.SUPABASE_URL
  const secretKey = process.env.SUPABASE_SECRET_KEY

  if (!url || !secretKey) {
    throw new Error(
      'SUPABASE_URL과 SUPABASE_SECRET_KEY 환경변수를 설정해 주세요.'
    )
  }

  if (secretKey.startsWith('sb_publishable_')) {
    throw new Error(
      'SUPABASE_SECRET_KEY에는 publishable 키가 아닌 서버 secret 키를 설정해 주세요.'
    )
  }

  return createClient<Database>(url, secretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}
