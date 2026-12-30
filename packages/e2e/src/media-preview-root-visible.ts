import type { Test } from '@lvce-editor/test-with-playwright'
import { getFixtureUri } from './_getFixtureUri.ts'

export const name = 'media-preview-root-visible'

export const test: Test = async ({ expect, Locator, Main }) => {
  const uri = getFixtureUri('../files/file.png')
  await Main.openUri(uri)

  const preview = Locator('.MediaPreview')
  await expect(preview).toBeVisible()
  await expect(preview).toHaveClass('MediaPreview')
}
