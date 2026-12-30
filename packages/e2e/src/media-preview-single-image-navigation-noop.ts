import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'media-preview-single-image-navigation-noop'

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

export const test: Test = async ({ Command, expect, FileSystem, KeyBoard, Locator, Main, Settings }) => {
  await Settings.update({ 'statusBar.itemsVisible': true })
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.setFiles([
    {
      content:
        '<svg width="120" height="80" viewBox="0 0 120 80" xmlns="http://www.w3.org/2000/svg"><rect width="120" height="80" fill="blue" /></svg>',
      uri: `${tmpDir}/only.svg`,
    },
  ])
  await Main.openUri(`${tmpDir}/only.svg`)
  const preview = Locator('.MediaPreview')
  const image = Locator('.MediaPreviewImage')
  const dimensions = Locator('.StatusBarItem[name="media-preview-dimensions"]')
  const states = await Command.execute('Viewlet.getAllStates')
  const viewlets = Object.values(states as Readonly<Record<string, { readonly uid: number; readonly viewId: string }>>)
  const mediaPreview = viewlets.find(({ viewId }) => viewId === 'builtin.media-preview')!
  await Command.execute('Viewlet.focusSelector', mediaPreview.uid, '.MediaPreview')
  await expect(preview).toBeFocused()
  await waitForExpectation(() => expect(image).toHaveJSProperty('naturalWidth', 120))
  await waitForExpectation(() => expect(dimensions).toHaveText('120 × 80'))

  await KeyBoard.press('ArrowRight')
  await KeyBoard.press('ArrowLeft')
  await expect(image).toHaveJSProperty('naturalWidth', 120)
  await expect(dimensions).toHaveText('120 × 80')
  await expect(preview).toBeFocused()
}
