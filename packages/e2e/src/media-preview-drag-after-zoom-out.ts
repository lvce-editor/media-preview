import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'media-preview-drag-after-zoom-out'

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

// Uses its own file: with --reuse-page, zoom and drag state is restored per URI, so sharing file.png leaks into other tests.
export const test: Test = async ({ Command, expect, FileSystem, Locator, Main }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const imageUri = `${tmpDir}/drag-after-zoom-out.svg`
  await FileSystem.setFiles([
    {
      content: '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="256" height="256" fill="red"/></svg>',
      uri: imageUri,
    },
  ])
  await Main.openUri(imageUri)
  const image = Locator('.MediaPreviewImage')
  await waitForExpectation(() => expect(image).toHaveJSProperty('naturalWidth', 256))
  const states = await Command.execute('Viewlet.getAllStates')
  const viewlets = Object.values(states as Readonly<Record<string, { readonly uid: number; readonly viewId: string }>>)
  const mediaPreview = viewlets.find(({ viewId }) => viewId === 'builtin.media-preview')!
  await Command.execute('Viewlet.executeViewletCommand', mediaPreview.uid, 'handleViewCommand', 'handleMediaPreviewWheel', 200, 0)
  await Command.execute('Viewlet.executeViewletCommand', mediaPreview.uid, 'handleViewCommand', 'handleMediaPreviewPointerDown', 0, 0, 0)
  await Command.execute('Viewlet.executeViewletCommand', mediaPreview.uid, 'handleViewCommand', 'handleMediaPreviewPointerMove', 20, 10)
  await Command.execute('Viewlet.executeViewletCommand', mediaPreview.uid, 'handleViewCommand', 'handleMediaPreviewPointerUp', 20, 10)
  const content = Locator('.MediaPreviewContent')
  await waitForExpectation(() => expect(content).toHaveCSS('transform', 'matrix(0.5, 0, 0, 0.5, 20, 10)'))
}
