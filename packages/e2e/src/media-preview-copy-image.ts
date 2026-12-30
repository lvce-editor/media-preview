import type { Test } from '@lvce-editor/test-with-playwright'
import { getFixtureUri } from './_getFixtureUri.ts'
import { isElectron } from './_isElectron.ts'

export const name = 'media-preview-copy-image'

// Skipped only in Electron: the Electron app 0.131.1 does not provide the FileSystem.readFileAsBuffer command. Browser runs still cover this scenario.
export const skip = isElectron()

export const test: Test = async ({ ClipBoard, Command, ContextMenu, expect, Locator, Main }) => {
  const imageUri = getFixtureUri('../files/file.png')
  await Main.openUri(imageUri)

  await ClipBoard.enableMemoryClipBoard()
  const image = Locator('.MediaPreviewImage')
  await expect(image).toHaveCount(1)
  const states = await Command.execute('Viewlet.getAllStates')
  const viewlets = Object.values(states as Readonly<Record<string, { readonly uid: number; readonly viewId: string }>>)
  const mediaPreview = viewlets.find(({ viewId }) => viewId === 'builtin.media-preview')!
  await Command.execute('Viewlet.executeViewletCommand', mediaPreview.uid, 'handleContextMenu', 'image', 10, 10)
  await ContextMenu.selectItem('Copy Image')

  await ClipBoard.shouldHaveImage(imageUri)
}
