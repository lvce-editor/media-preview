import type { Test } from '@lvce-editor/test-with-playwright'
import { getFixtureUri } from './_getFixtureUri.ts'

export const name = 'media-preview-jpe-visible'

export const test: Test = async ({ expect, Locator, Main }) => {
  const uri = getFixtureUri('../files/sample.jpe')
  await Main.openUri(uri)

  const image = Locator('.MediaPreviewImage')
  const error = Locator('.MediaPreviewError')
  await expect(image).toBeVisible()
  await expect(error).toHaveCount(0)
}
