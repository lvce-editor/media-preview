import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'media-preview-component-state'

interface ComponentInfo {
  readonly editable: boolean
  readonly moduleId: string
  readonly uid: number
}

interface ComponentStateValue {
  readonly image: { readonly domMatrix: unknown }
  readonly view: { readonly error: unknown; readonly errorMessage?: string }
}

export const test: Test = async ({ ComponentState, expect, FileSystem, Locator, Main }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/state.png`, '')
  await Main.openUri(`${tmpDir}/state.png`)
  const errorMessage = Locator('.MediaPreviewError')
  await expect(errorMessage).toBeVisible()
  const components = await ComponentState.getComponents()
  const component = components.find((item) => item.moduleId === 'ExtensionView')
  if (!component?.editable) {
    throw new Error('Expected editable extension component state')
  }
  const state = await ComponentState.getState<ComponentStateValue>(component.uid)
  const { image, view } = state
  if (!image.domMatrix || !view.error) {
    throw new Error('Expected live image and view state')
  }
  await ComponentState.setState(component.uid, {
    ...state,
    view: { ...view, errorMessage: 'Inspector image error' },
  })
  await expect(errorMessage).toContainText('Inspector image error')
}
