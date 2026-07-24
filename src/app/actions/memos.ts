'use server'

import { revalidatePath } from 'next/cache'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { Memo, MemoCategory, MemoFormData } from '@/types/memo'
import { toMemo } from '@/utils/memoMapper'

const UUID_V4_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

const MEMO_CATEGORIES = new Set<MemoCategory>([
  'personal',
  'work',
  'study',
  'idea',
  'other',
])

const parseMemoFormData = (formData: MemoFormData): MemoFormData => {
  const title = formData.title.trim()
  const content = formData.content.trim()

  if (!title || !content) {
    throw new Error('제목과 내용을 모두 입력해 주세요.')
  }

  if (title.length > 200) {
    throw new Error('제목은 200자 이내로 입력해 주세요.')
  }

  if (content.length > 50000) {
    throw new Error('내용은 50,000자 이내로 입력해 주세요.')
  }

  if (!MEMO_CATEGORIES.has(formData.category as MemoCategory)) {
    throw new Error('올바른 카테고리를 선택해 주세요.')
  }

  const tags = Array.from(
    new Set(formData.tags.map(tag => tag.trim()).filter(Boolean))
  )

  if (tags.length > 20 || tags.some(tag => tag.length > 50)) {
    throw new Error('태그는 20개 이하, 각 50자 이내로 입력해 주세요.')
  }

  return {
    title,
    content,
    category: formData.category,
    tags,
  }
}

const assertUuidV4 = (id: string) => {
  if (!UUID_V4_PATTERN.test(id)) {
    throw new Error('올바르지 않은 메모 ID입니다.')
  }
}

export async function getMemos(): Promise<Memo[]> {
  const supabase = createSupabaseServerClient()
  const { data, error } = await supabase
    .from('memos')
    .select('*')
    .order('updated_at', { ascending: false })

  if (error) {
    console.error('메모 조회 실패:', error)
    throw new Error('메모를 불러오지 못했습니다.')
  }

  return data.map(toMemo)
}

export async function createMemo(formData: MemoFormData): Promise<Memo> {
  const input = parseMemoFormData(formData)
  const supabase = createSupabaseServerClient()
  const { data, error } = await supabase
    .from('memos')
    .insert({
      title: input.title,
      content: input.content,
      category: input.category,
      tags: input.tags,
    })
    .select()
    .single()

  if (error) {
    console.error('메모 생성 실패:', error)
    throw new Error('메모를 저장하지 못했습니다.')
  }

  revalidatePath('/')
  return toMemo(data)
}

export async function updateMemo(
  id: string,
  formData: MemoFormData
): Promise<Memo> {
  assertUuidV4(id)
  const input = parseMemoFormData(formData)
  const supabase = createSupabaseServerClient()
  const { data, error } = await supabase
    .from('memos')
    .update({
      title: input.title,
      content: input.content,
      category: input.category,
      tags: input.tags,
    })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('메모 수정 실패:', error)
    throw new Error('메모를 수정하지 못했습니다.')
  }

  revalidatePath('/')
  return toMemo(data)
}

export async function deleteMemo(id: string): Promise<string> {
  assertUuidV4(id)
  const supabase = createSupabaseServerClient()
  const { data, error } = await supabase
    .from('memos')
    .delete()
    .eq('id', id)
    .select('id')
    .single()

  if (error) {
    console.error('메모 삭제 실패:', error)
    throw new Error('메모를 삭제하지 못했습니다.')
  }

  revalidatePath('/')
  return data.id
}
