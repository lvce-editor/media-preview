import type { Test } from '@lvce-editor/test-with-playwright'
import { getFixtureUri } from './_getFixtureUri.ts'

export const name = 'media-preview-electron-runtime.electron'

// Electron-only: browser runs skip `*.electron.ts` modules, so this test checks the Electron runtime itself.
export const test: Test = async ({ expect, Locator, Main }) => {
  if (!navigator.userAgent.includes('Electron/')) {
    throw new Error(`expected an Electron user agent, got ${navigator.userAgent}`)
  }
  const uri = getFixtureUri('../files/file.png')
  await Main.openUri(uri)

  const image = Locator('.MediaPreviewImage')
  const error = Locator('.MediaPreviewError')
  await expect(image).toBeVisible()
  await expect(error).toHaveCount(0)
}
