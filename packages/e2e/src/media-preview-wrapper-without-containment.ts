import type { Test } from '@lvce-editor/test-with-playwright'
import { getFixtureUri } from './_getFixtureUri.ts'

export const name = 'media-preview-wrapper-without-containment'

export const test: Test = async ({ expect, Locator, Main }) => {
  const uri = getFixtureUri('../files/file.png')
  await Main.openUri(uri)

  const wrapper = Locator('.MediaPreviewImageWrapper')
  await expect(wrapper).toHaveCSS('contain', 'none')
}
