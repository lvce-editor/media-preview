import type { Test } from '@lvce-editor/test-with-playwright'
import { getFixtureUri } from './_getFixtureUri.ts'

export const name = 'media-preview-non-primary-pointer-does-not-drag'

export const test: Test = async ({ expect, Locator, Main }) => {
  const uri = getFixtureUri('../files/file.png')
  await Main.openUri(uri)

  const preview = Locator('.MediaPreview')
  /* eslint-disable @typescript-eslint/no-deprecated */
  // @ts-expect-error The pinned runner supports pointer event initialization at runtime.
  await preview.dispatchEvent('pointerdown', {
    bubbles: true,
    button: 1,
    clientX: 10,
    clientY: 10,
    pointerId: 1,
  })
  /* eslint-enable @typescript-eslint/no-deprecated */

  await expect(preview).toHaveClass('MediaPreview')
}
