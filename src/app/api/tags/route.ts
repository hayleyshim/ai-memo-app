import { generateObject } from 'ai'
import { google } from '@ai-sdk/google'
import { z } from 'zod'

interface TagsRequestBody {
  title?: unknown
  content?: unknown
}

const tagsSchema = z.object({
  tags: z.array(z.string()).max(5),
})

export async function POST(req: Request) {
  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    return Response.json(
      { error: 'GOOGLE_GENERATIVE_AI_API_KEY가 설정되지 않았습니다.' },
      { status: 500 }
    )
  }

  let body: TagsRequestBody

  try {
    body = await req.json()
  } catch {
    return Response.json(
      { error: '요청 본문이 올바르지 않습니다.' },
      { status: 400 }
    )
  }

  const title = typeof body.title === 'string' ? body.title.trim() : ''
  const content = typeof body.content === 'string' ? body.content.trim() : ''

  if (!content) {
    return Response.json(
      { error: '태그를 생성할 메모 내용이 필요합니다.' },
      { status: 400 }
    )
  }

  try {
    const { object } = await generateObject({
      model: google('gemini-2.5-flash'),
      schema: tagsSchema,
      system:
        '메모의 제목과 내용을 분석해 핵심 키워드를 한국어 태그로 최대 5개 생성하세요. 짧은 명사 위주로 만들고, 중복이나 특수기호(#)는 넣지 마세요.',
      prompt: `제목: ${title || '(제목 없음)'}\n\n내용:\n${content}`,
    })

    const tags = Array.from(
      new Set(
        object.tags
          .map(tag => tag.replace(/^#/, '').trim())
          .filter(tag => tag.length > 0)
      )
    )

    return Response.json({ tags })
  } catch {
    return Response.json(
      {
        error: '태그 생성 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.',
      },
      { status: 502 }
    )
  }
}
