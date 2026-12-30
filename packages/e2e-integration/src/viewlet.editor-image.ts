import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.editor-image'

export const skip = true

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(
    `${tmpDir}/file1.svg`,
    `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><circle cx="50" cy="50" r="50" fill="blue"/></svg>`,
  )

  await Workspace.setUri(tmpDir)

  // act
  await Main.openUri(`${tmpDir}/file1.svg`)

  // assert
  const viewletImage = Locator('.Viewlet.EditorImage')
  await expect(viewletImage).toBeVisible()

  // act
  // eslint-disable-next-line @typescript-eslint/no-deprecated -- pointer and wheel events have no typed command yet
  await viewletImage.dispatchEvent('wheel', {
    bubbles: true,
    clientX: 0,
    clientY: 0,
    deltaX: 0,
    deltaY: -26,
  })

  // assert
  const imageWrapper = Locator('.ImageContent')
  await expect(imageWrapper).toHaveCSS('transform', 'matrix(1.13, 0, 0, 1.13, 0, 7.15)')

  // workaround for not being setPointerCapture() not working on
  // synthetic events
  await Command.execute('PointerCapture.mock')

  // act
  // eslint-disable-next-line @typescript-eslint/no-deprecated -- pointer and wheel events have no typed command yet
  await viewletImage.dispatchEvent('pointerdown', {
    bubbles: true,
    clientX: 0,
    clientY: 0,
  })
  // eslint-disable-next-line @typescript-eslint/no-deprecated -- pointer and wheel events have no typed command yet
  await viewletImage.dispatchEvent('pointermove', {
    bubbles: true,
    clientX: 1,
    clientY: 0,
  })
  // eslint-disable-next-line @typescript-eslint/no-deprecated -- pointer and wheel events have no typed command yet
  await viewletImage.dispatchEvent('pointerup', {
    bubbles: true,
    clientX: 0,
    clientY: 0,
  })

  // assert
  await expect(imageWrapper).toHaveCSS('transform', 'matrix(1.13, 0, 0, 1.13, 1, 7.15)')

  // act
  await Command.execute('PointerCapture.unmock')
}
