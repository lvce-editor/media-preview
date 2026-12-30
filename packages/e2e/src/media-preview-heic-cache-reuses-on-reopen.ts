import type { Test } from '@lvce-editor/test-with-playwright'
import { getFixtureUri } from './_getFixtureUri.ts'
import { isElectron } from './_isElectron.ts'

export const name = 'media-preview-heic-cache-reuses-on-reopen'

// Skipped only in Electron: HEIC conversion output does not display in the Electron app 0.131.1. Browser runs still cover this scenario.
export const skip = isElectron()

export const test: Test = async ({ expect, Locator, Main }) => {
  const uri = getFixtureUri('../files/green.heic')
  const image = Locator('.MediaPreviewImage')
  const error = Locator('.MediaPreviewError')

  await Main.openUri(uri)
  await expect(image).toBeVisible()
  await Main.closeAllEditors()
  await Main.openUri(uri)
  await expect(image).toBeVisible()
  await expect(error).toHaveCount(0)
}
