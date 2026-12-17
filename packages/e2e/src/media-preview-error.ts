import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'media-preview-error'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  const text = `abc`
  await FileSystem.writeFile(`${tmpDir}/test.png`, text)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  // act
  await Main.openUri(`${tmpDir}/test.png`)

  // assert
  const error = Locator('.MediaPreviewErrorMessage')
  await expect(error).toBeVisible()
  await expect(error).toHaveText('Image could not be loaded')
}
