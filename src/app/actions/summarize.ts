'use server'

import { google } from '@ai-sdk/google'
import { generateText } from 'ai'

interface SummarizeInput {
  title: string
  content: string
}

export async function summarizeMemo({
  title,
  content,
}: SummarizeInput): Promise<{ summary: string }> {
  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    throw new Error('GOOGLE_GENERATIVE_AI_API_KEY가 설정되지 않았습니다.')
  }

  const normalizedTitle = title.trim()
  const normalizedContent = content.trim()

  if (!normalizedContent) {
    throw new Error('요약할 메모 내용이 필요합니다.')
  }

  if (normalizedContent.length > 50000) {
    throw new Error('요약할 내용은 50,000자 이내여야 합니다.')
  }

  try {
    const { text } = await generateText({
      model: google('gemini-2.5-flash'),
      system:
        '당신은 메모 요약 도우미입니다. 주어진 메모의 핵심만 한국어로 2~4문장으로 간결하게 요약하세요. 불필요한 서론이나 인사말은 넣지 마세요.',
      prompt: `제목: ${normalizedTitle || '(제목 없음)'}\n\n내용:\n${normalizedContent}`,
    })

    return { summary: text }
  } catch (error) {
    console.error('메모 요약 실패:', error)
    throw new Error(
      '메모 요약 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.'
    )
  }
}
