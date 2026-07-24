'use client'

import { useCallback, useMemo, useState } from 'react'
import {
  createMemo as createMemoAction,
  deleteMemo as deleteMemoAction,
  updateMemo as updateMemoAction,
} from '@/app/actions/memos'
import { Memo, MemoFormData } from '@/types/memo'

export const useMemos = (initialMemos: Memo[]) => {
  const [memos, setMemos] = useState<Memo[]>(initialMemos)
  const [isMutating, setIsMutating] = useState(false)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')

  const runMutation = useCallback(
    async <T>(mutation: () => Promise<T>): Promise<T> => {
      setIsMutating(true)
      setError('')

      try {
        return await mutation()
      } catch (mutationError) {
        const message =
          mutationError instanceof Error
            ? mutationError.message
            : '메모 처리 중 오류가 발생했습니다.'
        setError(message)
        throw mutationError
      } finally {
        setIsMutating(false)
      }
    },
    []
  )

  const createMemo = useCallback(
    async (formData: MemoFormData): Promise<Memo> => {
      return runMutation(async () => {
        const newMemo = await createMemoAction(formData)
        setMemos(prev => [newMemo, ...prev])
        return newMemo
      })
    },
    [runMutation]
  )

  const updateMemo = useCallback(
    async (id: string, formData: MemoFormData): Promise<Memo> => {
      return runMutation(async () => {
        const updatedMemo = await updateMemoAction(id, formData)
        setMemos(prev =>
          prev.map(memo => (memo.id === id ? updatedMemo : memo))
        )
        return updatedMemo
      })
    },
    [runMutation]
  )

  const deleteMemo = useCallback(
    async (id: string): Promise<void> => {
      await runMutation(async () => {
        await deleteMemoAction(id)
        setMemos(prev => prev.filter(memo => memo.id !== id))
      })
    },
    [runMutation]
  )

  const clearError = useCallback(() => {
    setError('')
  }, [])

  // 메모 검색
  const searchMemos = useCallback((query: string): void => {
    setSearchQuery(query)
  }, [])

  // 카테고리 필터링
  const filterByCategory = useCallback((category: string): void => {
    setSelectedCategory(category)
  }, [])

  // 특정 메모 가져오기
  const getMemoById = useCallback(
    (id: string): Memo | undefined => {
      return memos.find(memo => memo.id === id)
    },
    [memos]
  )

  // 필터링된 메모 목록
  const filteredMemos = useMemo(() => {
    let filtered = memos

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(memo => memo.category === selectedCategory)
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        memo =>
          memo.title.toLowerCase().includes(query) ||
          memo.content.toLowerCase().includes(query) ||
          memo.tags.some(tag => tag.toLowerCase().includes(query))
      )
    }

    return filtered
  }, [memos, selectedCategory, searchQuery])

  // 통계 정보
  const stats = useMemo(() => {
    const totalMemos = memos.length
    const categoryCounts = memos.reduce(
      (acc, memo) => {
        acc[memo.category] = (acc[memo.category] || 0) + 1
        return acc
      },
      {} as Record<string, number>
    )

    return {
      total: totalMemos,
      byCategory: categoryCounts,
      filtered: filteredMemos.length,
    }
  }, [memos, filteredMemos])

  return {
    memos: filteredMemos,
    allMemos: memos,
    loading: false,
    isMutating,
    error,
    searchQuery,
    selectedCategory,
    stats,
    createMemo,
    updateMemo,
    deleteMemo,
    getMemoById,
    searchMemos,
    filterByCategory,
    clearError,
  }
}
