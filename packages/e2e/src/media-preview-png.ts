import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'media-preview-png'

// The fixture is decoded as text because the pinned test API does not expose a binary workspace write.
export const skip = true

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()

  const url = new URL('../files/file.png', import.meta.url)
  const response = await fetch(url)
  const text = await response.text()
  // TODO allow file system write to accept arraybuffer
  await FileSystem.writeFile(`${tmpDir}/test.png`, text)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  // act
  await Main.openUri(`${tmpDir}/test.png`)

  // assert

  const image = Locator('.MediaPreview img')
  await expect(image).toBeVisible()
}
