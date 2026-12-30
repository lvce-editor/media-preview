import type { Test } from '@lvce-editor/test-with-playwright'
import { getFixtureUri } from './_getFixtureUri.ts'

export const name = 'media-preview-copy-path'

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
  await ContextMenu.selectItem('Copy Path')

  await ClipBoard.shouldHaveText(imageUri)
}
