import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'media-preview-navigation-resets-zoom'

const getSvg = (width: number): string => {
  return `<svg width="${width}" height="100" viewBox="0 0 ${width} 100" xmlns="http://www.w3.org/2000/svg">
  <rect width="${width}" height="100" fill="red" />
</svg>`
}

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

export const test: Test = async ({ Command, expect, FileSystem, KeyBoard, Locator, Main }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.setFiles([
    { content: getSvg(100), uri: `${tmpDir}/first.svg` },
    { content: getSvg(200), uri: `${tmpDir}/second.svg` },
  ])
  await Main.openUri(`${tmpDir}/first.svg`)
  const image = Locator('.MediaPreviewImage')
  await waitForExpectation(() => expect(image).toHaveJSProperty('naturalWidth', 100))
  const states = await Command.execute('Viewlet.getAllStates')
  const viewlets = Object.values(states as Readonly<Record<string, { readonly uid: number; readonly viewId: string }>>)
  const mediaPreview = viewlets.find(({ viewId }) => viewId === 'builtin.media-preview')!
  await Command.execute('Viewlet.focusSelector', mediaPreview.uid, '.MediaPreview')
  await Command.execute('Viewlet.executeViewletCommand', mediaPreview.uid, 'handleViewCommand', 'handleMediaPreviewWheel', -200, 0)
  const content = Locator('.MediaPreviewContent')
  await waitForExpectation(() => expect(content).toHaveCSS('transform', 'matrix(2, 0, 0, 2, 0, 0)'))

  await KeyBoard.press('ArrowRight')
  await waitForExpectation(() => expect(image).toHaveJSProperty('naturalWidth', 200))
  await waitForExpectation(() => expect(content).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)'))
}
