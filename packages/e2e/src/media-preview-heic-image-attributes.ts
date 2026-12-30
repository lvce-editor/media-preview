import type { Test } from '@lvce-editor/test-with-playwright'
import { getFixtureUri } from './_getFixtureUri.ts'
import { isElectron } from './_isElectron.ts'

export const name = 'media-preview-heic-image-attributes'

// Skipped only in Electron: HEIC conversion output does not display in the Electron app 0.131.1. Browser runs still cover this scenario.
export const skip = isElectron()

export const test: Test = async ({ expect, Locator, Main }) => {
  const uri = getFixtureUri('../files/green.heic')
  await Main.openUri(uri)

  const image = Locator('.MediaPreviewImage')
  await expect(image).toHaveAttribute('alt', '')
  await expect(image).toHaveAttribute('decoding', 'async')
  await expect(image).toHaveAttribute('draggable', 'false')
  await expect(image).toHaveAttribute('height', '1')
  await expect(image).toHaveAttribute('width', '1')
}
