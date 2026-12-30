import type { Test } from '@lvce-editor/test-with-playwright'
import { getFixtureUri } from './_getFixtureUri.ts'

export const name = 'media-preview-webp-visible'

export const test: Test = async ({ expect, Locator, Main }) => {
  const uri = getFixtureUri('../files/sample.webp')
  await Main.openUri(uri)

  const image = Locator('.MediaPreviewImage')
  await expect(image).toBeVisible()
}
