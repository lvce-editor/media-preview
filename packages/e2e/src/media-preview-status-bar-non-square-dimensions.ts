import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'media-preview-status-bar-non-square-dimensions'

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
  const uri = `${tmpDir}/wide.svg`
  await FileSystem.writeFile(
    uri,
    '<svg width="300" height="120" viewBox="0 0 300 120" xmlns="http://www.w3.org/2000/svg"><rect width="300" height="120" fill="green" /></svg>',
  )
  await Main.openUri(uri)

  const image = Locator('.MediaPreviewImage')
  const dimensions = Locator('.StatusBarItem[name="media-preview-dimensions"]')
  await waitForExpectation(() => expect(image).toHaveJSProperty('naturalWidth', 300))
  await waitForExpectation(() => expect(dimensions).toHaveText('300 × 120'))
  await expect(dimensions).toBeVisible()
}
