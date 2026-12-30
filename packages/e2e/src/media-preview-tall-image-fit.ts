import type { Test } from '@lvce-editor/test-with-playwright'
import { isElectron } from './_isElectron.ts'

const tallSvg = `<svg width="100" height="1000" viewBox="0 0 100 1000" xmlns="http://www.w3.org/2000/svg">
  <rect width="100" height="1000" fill="red" />
</svg>`

export const name = 'media-preview-tall-image-fit'

// Skipped only in Electron: the Electron window renders this image 1px narrower than Chromium. Browser runs still cover this scenario.
export const skip = isElectron()

export const test: Test = async ({ expect, FileSystem, Locator, Main }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const uri = `${tmpDir}/tall.svg`
  await FileSystem.setFiles([{ content: tallSvg, uri }])
  await Main.openUri(uri)

  const image = Locator('.MediaPreviewImage')
  await expect(image).toHaveJSProperty('naturalWidth', 100)
  await expect(image).toHaveJSProperty('naturalHeight', 1000)
  await expect(image).toHaveJSProperty('offsetWidth', 64)
  await expect(image).toHaveJSProperty('offsetHeight', 642)
}
