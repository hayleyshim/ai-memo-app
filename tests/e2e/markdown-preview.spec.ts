import { test, expect } from '@playwright/test'

const MARKDOWN_CONTENT = `# 마크다운 테스트

**굵은 글씨**와 *기울임*을 확인합니다.

## 할 일

- [x] 원본 패널
- [ ] 미리보기 패널
- 일반 목록

코드: \`useDeferredValue\`

> 인용문 테스트

[React 문서](https://react.dev)`

test.describe('마크다운 프리뷰 상세보기', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { name: '메모 앱' })).toBeVisible()
  })

  test('마크다운 메모 생성 후 상세보기에서 원본/미리보기가 함께 렌더링된다', async ({
    page,
  }) => {
    const markdownTitle = `마크다운 프리뷰 검증-${Date.now()}`

    // 1) 마크다운 메모 생성 (브라우저 수동 검증과 동일 흐름)
    await page.getByRole('button', { name: '새 메모' }).click()
    await expect(
      page.getByRole('heading', { name: '새 메모 작성' })
    ).toBeVisible()

    await page.getByLabel('제목 *').fill(markdownTitle)
    await page.getByLabel('내용 *').fill(MARKDOWN_CONTENT)
    await page.getByRole('button', { name: '저장하기' }).click()

    await expect(
      page.getByRole('button', { name: `${markdownTitle} 상세보기` })
    ).toBeVisible()

    // 2) 카드 클릭 → 상세보기
    await page
      .getByRole('button', { name: `${markdownTitle} 상세보기` })
      .click()

    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(
      dialog.getByRole('heading', { name: markdownTitle })
    ).toBeVisible()

    const raw = dialog.getByTestId('memo-detail-raw')
    const preview = dialog.getByTestId('memo-detail-preview')

    await expect(dialog.getByText('원본', { exact: true })).toBeVisible()
    await expect(dialog.getByText('미리보기', { exact: true })).toBeVisible()
    await expect(raw).toBeVisible()
    await expect(preview).toBeVisible()

    // 3) 원본: 마크다운 문법 그대로
    await expect(raw).toContainText('# 마크다운 테스트')
    await expect(raw).toContainText('**굵은 글씨**')
    await expect(raw).toContainText('[React 문서](https://react.dev)')

    // 4) 미리보기: HTML로 변환
    await expect(preview.locator('h1')).toHaveText('마크다운 테스트')
    await expect(preview.locator('h2')).toHaveText('할 일')
    await expect(preview.locator('strong')).toHaveText('굵은 글씨')
    await expect(preview.locator('em')).toHaveText('기울임')
    await expect(preview.locator('code')).toHaveText('useDeferredValue')
    await expect(preview.locator('blockquote')).toContainText('인용문 테스트')
    await expect(preview.locator('a[href="https://react.dev"]')).toHaveText(
      'React 문서'
    )
    await expect(preview.locator('input[type="checkbox"]')).toHaveCount(2)
    await expect(preview.getByRole('listitem')).toContainText(['일반 목록'])

    page.once('dialog', dialogEvent => dialogEvent.accept())
    await dialog.getByRole('button', { name: '메모 삭제' }).click()
    await expect(
      page.getByRole('button', { name: `${markdownTitle} 상세보기` })
    ).toHaveCount(0)
  })

  test('목록 마크다운이 미리보기에서 ul/li로 렌더링된다', async ({ page }) => {
    const listTitle = `목록 렌더링 검증-${Date.now()}`
    const listContent =
      '준비사항:\n\n- 프로젝트 범위 정의서 작성\n- 팀원별 역할 분담\n- 일정 계획 수립\n- 필요한 리소스 정리'

    await page.getByRole('button', { name: '새 메모' }).click()
    await page.getByLabel('제목 *').fill(listTitle)
    await page.getByLabel('내용 *').fill(listContent)
    await page.getByRole('button', { name: '저장하기' }).click()

    await page.getByRole('button', { name: `${listTitle} 상세보기` }).click()

    const dialog = page.getByRole('dialog')
    const raw = dialog.getByTestId('memo-detail-raw')
    const preview = dialog.getByTestId('memo-detail-preview')

    await expect(raw).toContainText('- 프로젝트 범위 정의서 작성')
    await expect(preview.locator('ul li')).toHaveCount(4)
    await expect(preview.locator('ul li').nth(0)).toHaveText(
      '프로젝트 범위 정의서 작성'
    )
    // 미리보기에는 원본의 '- ' 접두사가 없어야 함
    await expect(preview).not.toContainText('- 프로젝트 범위 정의서 작성')

    page.once('dialog', dialogEvent => dialogEvent.accept())
    await dialog.getByRole('button', { name: '메모 삭제' }).click()
    await expect(
      page.getByRole('button', { name: `${listTitle} 상세보기` })
    ).toHaveCount(0)
  })
})
