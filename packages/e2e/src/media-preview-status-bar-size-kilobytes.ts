import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'media-preview-status-bar-size-kilobytes'

const waitForExpectation = async (assertion: () => Promise<void>): Promise<void> => {
  for (let attempt = 0; attempt < 40; attempt++) {
    try {
      await assertion()
      return
    } catch {
      // eslint-disable-next-line e2e/no-timeouts -- The test framework has no observable wait for status bar updates.
      await new Promise((resolve) => setTimeout(resolve, 50))
    }
  }
  await assertion()
}

export const test: Test = async ({ expect, FileSystem, Locator, Main, Settings }) => {
  await Settings.update({ 'statusBar.itemsVisible': true })
  const tmpDir = await FileSystem.getTmpDir()
  const uri = `${tmpDir}/padded.svg`
  const base = '<svg width="10" height="10" viewBox="0 0 10 10" xmlns="http://www.w3.org/2000/svg"><rect width="10" height="10" fill="red" /></svg>'
  // Trailing whitespace after the root element keeps the SVG valid while making the file exactly 2048 bytes.
  await FileSystem.writeFile(uri, base.padEnd(2048))
  await Main.openUri(uri)

  const image = Locator('.MediaPreviewImage')
  const size = Locator('.StatusBarItem[name="media-preview-size"]')
  await waitForExpectation(() => expect(image).toHaveJSProperty('naturalWidth', 10))
  await waitForExpectation(() => expect(size).toHaveText('2.0 kB'))
  await expect(size).toBeVisible()
}
