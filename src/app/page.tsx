import { getMemos } from '@/app/actions/memos'
import MemoApp from '@/components/MemoApp'

export const dynamic = 'force-dynamic'

export default async function Home() {
  const memos = await getMemos()

  return <MemoApp initialMemos={memos} />
}
