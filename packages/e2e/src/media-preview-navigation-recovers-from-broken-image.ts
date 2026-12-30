import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'media-preview-navigation-recovers-from-broken-image'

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

export const test: Test = async ({ Command, expect, FileSystem, KeyBoard, Locator, Main, Settings }) => {
  await Settings.update({ 'statusBar.itemsVisible': true })
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.setFiles([
    { content: getSvg(100), uri: `${tmpDir}/a.svg` },
    { content: 'not a valid svg image', uri: `${tmpDir}/b.svg` },
    { content: getSvg(300), uri: `${tmpDir}/c.svg` },
  ])
  await Main.openUri(`${tmpDir}/a.svg`)
  const preview = Locator('.MediaPreview')
  const error = Locator('.MediaPreviewError')
  const dimensions = Locator('.StatusBarItem[name="media-preview-dimensions"]')
  const states = await Command.execute('Viewlet.getAllStates')
  const viewlets = Object.values(states as Readonly<Record<string, { readonly uid: number; readonly viewId: string }>>)
  const mediaPreview = viewlets.find(({ viewId }) => viewId === 'builtin.media-preview')!
  await Command.execute('Viewlet.focusSelector', mediaPreview.uid, '.MediaPreview')
  await waitForExpectation(() => expect(dimensions).toHaveText('100 × 100'))

  await KeyBoard.press('ArrowRight')
  await waitForExpectation(() => expect(error).toBeVisible())
  await expect(error).toBeVisible()

  await KeyBoard.press('ArrowRight')
  await waitForExpectation(() => expect(dimensions).toHaveText('300 × 100'))
  await expect(error).toHaveCount(0)
  await expect(preview).toBeFocused()
}
