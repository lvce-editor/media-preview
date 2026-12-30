import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'media-preview-status-bar-dashes-on-error'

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
  const uri = `${tmpDir}/invalid.png`
  await FileSystem.writeFile(uri, 'not an image')
  await Main.openUri(uri)

  const error = Locator('.MediaPreviewError')
  const dimensions = Locator('.StatusBarItem[name="media-preview-dimensions"]')
  await expect(error).toBeVisible()
  await waitForExpectation(() => expect(dimensions).toHaveText('— × —'))
  await expect(dimensions).toBeVisible()
}
