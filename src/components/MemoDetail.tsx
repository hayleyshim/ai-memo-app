'use client'

import { useCallback, useEffect, useState } from 'react'
import { summarizeMemo } from '@/app/actions/summarize'
import { Memo, MEMO_CATEGORIES } from '@/types/memo'
import MarkdownPreview from './MarkdownPreview'

interface MemoDetailProps {
  memo: Memo | null
  isOpen: boolean
  onClose: () => void
  onEdit: (memo: Memo) => void
  onDelete: (id: string) => Promise<void>
}

export default function MemoDetail({
  memo,
  isOpen,
  onClose,
  onEdit,
  onDelete,
}: MemoDetailProps) {
  const [summary, setSummary] = useState('')
  const [isSummarizing, setIsSummarizing] = useState(false)
  const [summaryError, setSummaryError] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  useEffect(() => {
    setSummary('')
    setSummaryError('')
    setIsSummarizing(false)
    setIsDeleting(false)
    setDeleteError('')
  }, [memo?.id, isOpen])

  const handleSummarize = useCallback(async () => {
    if (!memo || isSummarizing) return

    setIsSummarizing(true)
    setSummaryError('')
    setSummary('')

    try {
      const data = await summarizeMemo({
        title: memo.title,
        content: memo.content,
      })

      if (!data.summary) {
        throw new Error('요약 결과를 받지 못했습니다.')
      }

      setSummary(data.summary)
    } catch (error) {
      setSummaryError(
        error instanceof Error
          ? error.message
          : '메모 요약 중 오류가 발생했습니다.'
      )
    } finally {
      setIsSummarizing(false)
    }
  }, [memo, isSummarizing])

  if (!isOpen || !memo) return null

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const getCategoryColor = (category: string) => {
    const colors = {
      personal: 'bg-blue-100 text-blue-800',
      work: 'bg-green-100 text-green-800',
      study: 'bg-purple-100 text-purple-800',
      idea: 'bg-yellow-100 text-yellow-800',
      other: 'bg-gray-100 text-gray-800',
    }
    return colors[category as keyof typeof colors] || colors.other
  }

  const handleEdit = () => {
    onEdit(memo)
  }

  const handleDelete = async () => {
    if (window.confirm('정말로 이 메모를 삭제하시겠습니까?')) {
      setIsDeleting(true)
      setDeleteError('')

      try {
        await onDelete(memo.id)
        onClose()
      } catch (error) {
        setDeleteError(
          error instanceof Error
            ? error.message
            : '메모 삭제 중 오류가 발생했습니다.'
        )
      } finally {
        setIsDeleting(false)
      }
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div
        className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="memo-detail-title"
      >
        <div className="p-6">
          {/* 헤더 */}
          <div className="flex justify-between items-start mb-6">
            <div className="flex-1 pr-4">
              <h2
                id="memo-detail-title"
                className="text-xl font-semibold text-gray-900 mb-3"
              >
                {memo.title}
              </h2>
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(memo.category)}`}
                >
                  {MEMO_CATEGORIES[
                    memo.category as keyof typeof MEMO_CATEGORIES
                  ] || memo.category}
                </span>
                <span className="text-xs text-gray-500">
                  수정: {formatDate(memo.updatedAt)}
                </span>
                <span className="text-xs text-gray-500">
                  생성: {formatDate(memo.createdAt)}
                </span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              aria-label="상세보기 닫기"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          {/* 원본 / 미리보기 비교 */}
          <div className="mb-6 border-t border-b border-gray-100 py-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col min-h-0">
                <span className="mb-2 text-xs font-medium text-gray-500 uppercase tracking-wide">
                  원본
                </span>
                <div
                  className="flex-1 rounded-lg border border-gray-200 bg-gray-50 p-4 overflow-y-auto max-h-[50vh]"
                  data-testid="memo-detail-raw"
                >
                  <pre className="whitespace-pre-wrap break-words font-mono text-sm text-gray-700 m-0">
                    {memo.content}
                  </pre>
                </div>
              </div>
              <div className="flex flex-col min-h-0">
                <span className="mb-2 text-xs font-medium text-gray-500 uppercase tracking-wide">
                  미리보기
                </span>
                <div
                  className="flex-1 rounded-lg border border-gray-200 bg-white p-4 overflow-y-auto max-h-[50vh]"
                  data-testid="memo-detail-preview"
                >
                  <MarkdownPreview content={memo.content} />
                </div>
              </div>
            </div>
          </div>

          {/* AI 요약 */}
          <div className="mb-6">
            <div className="flex items-center justify-between gap-3 mb-3">
              <h3 className="text-sm font-medium text-gray-900">AI 요약</h3>
              <button
                type="button"
                onClick={handleSummarize}
                disabled={isSummarizing}
                className="px-3 py-1.5 text-sm bg-blue-600 text-white hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed rounded-lg transition-colors"
                data-testid="summarize-memo-btn"
                aria-label="AI로 메모 요약하기"
              >
                {isSummarizing ? '요약 중...' : 'AI 요약'}
              </button>
            </div>

            {isSummarizing && (
              <p className="text-sm text-gray-500" role="status">
                메모를 요약하고 있습니다...
              </p>
            )}

            {summaryError && (
              <p
                className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg p-3"
                role="alert"
                data-testid="memo-summary-error"
              >
                {summaryError}
              </p>
            )}

            {summary && !isSummarizing && (
              <div
                className="rounded-lg border border-blue-100 bg-blue-50 p-4 text-sm text-gray-800 whitespace-pre-wrap"
                data-testid="memo-summary"
              >
                {summary}
              </div>
            )}
          </div>

          {/* 태그 */}
          {memo.tags.length > 0 && (
            <div className="flex gap-2 flex-wrap mb-6">
              {memo.tags.map((tag, index) => (
                <span
                  key={index}
                  className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-md"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* 액션 버튼 */}
          {deleteError && (
            <p
              className="mb-3 text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg p-3"
              role="alert"
            >
              {deleteError}
            </p>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
            >
              닫기
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={isDeleting}
              className="px-4 py-2 border border-red-300 text-red-600 hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors"
              aria-label="메모 삭제"
            >
              {isDeleting ? '삭제 중...' : '삭제'}
            </button>
            <button
              type="button"
              onClick={handleEdit}
              className="flex-1 px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg transition-colors"
            >
              편집
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
