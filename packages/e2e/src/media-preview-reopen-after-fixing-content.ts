import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'media-preview-reopen-after-fixing-content'

const waitForExpectation = async (assertion: () => Promise<void>): Promise<void> => {
  for (let attempt = 0; attempt < 40; attempt++) {
    try {
      await assertion()
      return
    } catch {
      // eslint-disable-next-line e2e/no-timeouts -- The test framework has no observable wait for view updates.
      await new Promise((resolve) => setTimeout(resolve, 50))
    }
  }
  await assertion()
}

export const test: Test = async ({ expect, FileSystem, Locator, Main }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const uri = `${tmpDir}/fixed.svg`
  await FileSystem.writeFile(uri, 'not a valid svg image')
  await Main.openUri(uri)

  const error = Locator('.MediaPreviewError')
  await expect(error).toBeVisible()

  await FileSystem.writeFile(
    uri,
    '<svg width="50" height="50" viewBox="0 0 50 50" xmlns="http://www.w3.org/2000/svg"><rect width="50" height="50" fill="red" /></svg>',
  )
  await Main.closeAllEditors()
  await Main.openUri(uri)

  const image = Locator('.MediaPreviewImage')
  await waitForExpectation(() => expect(image).toHaveJSProperty('naturalWidth', 50))
  await expect(image).toBeVisible()
  await expect(error).toHaveCount(0)
}
