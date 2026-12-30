import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'media-preview-reset-zoom-and-drag'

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

export const test: Test = async ({ Command, ContextMenu, expect, FileSystem, Locator, Main }) => {
  // Uses its own file: with --reuse-page, zoom and drag state is restored per URI, so sharing file.png leaks zoom between tests.
  const tmpDir = await FileSystem.getTmpDir()
  const imageUri = `${tmpDir}/reset-zoom-and-drag.svg`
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
  await Command.execute('Viewlet.executeViewletCommand', mediaPreview.uid, 'handleViewCommand', 'handleMediaPreviewWheel', -100, 0)
  await Command.execute('Viewlet.executeViewletCommand', mediaPreview.uid, 'handleViewCommand', 'handleMediaPreviewPointerDown', 0, 0, 0)
  await Command.execute('Viewlet.executeViewletCommand', mediaPreview.uid, 'handleViewCommand', 'handleMediaPreviewPointerMove', 10, 20)
  await Command.execute('Viewlet.executeViewletCommand', mediaPreview.uid, 'handleViewCommand', 'handleMediaPreviewPointerUp', 10, 20)
  const content = Locator('.MediaPreviewContent')
  await waitForExpectation(() => expect(content).toHaveCSS('transform', 'matrix(1.5, 0, 0, 1.5, 10, 20)'))
  await Command.execute('Viewlet.executeViewletCommand', mediaPreview.uid, 'handleContextMenu', 'image', 10, 10)
  await ContextMenu.selectItem('Reset Image')
  await waitForExpectation(() => expect(content).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)'))
}
