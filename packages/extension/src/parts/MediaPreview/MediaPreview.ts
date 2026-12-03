import * as DomMatrix from '@lvce-editor/dom-matrix'
import type { WebView } from '../WebView/WebView.ts'
import * as Create from '../Create/Create.ts'
import * as GetState from '../GetState/GetState.ts'
import * as HandleError from '../HandleError/HandleError.ts'
import * as HandlePointerDown from '../HandlePointerDown/HandlePointerDown.ts'
import * as HandlePointerMove from '../HandlePointerMove/HandlePointerMove.ts'
import * as HandlePointerUp from '../HandlePointerUp/HandlePointerUp.ts'
import * as HandleWheel from '../HandleWheel/HandleWheel.ts'
import * as Reset from '../Reset/Reset.ts'
import * as WebViewStates from '../WebViewStates/WebViewStates.ts'

export interface State {
  readonly domMatrixString: string
  readonly error: boolean
  readonly pointerDown: boolean
  readonly previewMaxDimension: number
  readonly scale: number
  readonly webpQuality: number
}

export interface ComponentState extends Omit<WebView, 'domMatrix'> {
  readonly domMatrix: string
}

export const getComponentState = (id: number): ComponentState => {
  const state = GetState.getState(id)
  const { domMatrix } = state
  return { ...state, domMatrix: DomMatrix.toString(domMatrix) }
}

export const setComponentState = (id: number, state: ComponentState): void => {
  const { domMatrix } = state
  WebViewStates.set(id, { ...state, domMatrix: DomMatrix.parseDomMatrix(domMatrix) })
}

const serializeState = (state: WebView): State => {
  const { domMatrix, error, pointerDown, previewMaxDimension, webpQuality } = state
  return {
    domMatrixString: DomMatrix.toString(domMatrix),
    error,
    pointerDown,
    previewMaxDimension,
    scale: domMatrix.a,
    webpQuality,
  }
}

export const create = (id: number): State => {
  return serializeState(Create.create(id))
}

export const dispose = WebViewStates.remove

export const getState = (id: number): State => {
  return serializeState(GetState.getState(id))
}

const wrapCommand = <TParameters extends readonly unknown[]>(
  fn: (id: number, ...params: TParameters) => unknown,
): ((id: number, ...params: TParameters) => State) => {
  return (id: number, ...params: TParameters): State => {
    fn(id, ...params)
    return getState(id)
  }
}

export { getFullResolutionUrl, getUrl } from '../GetUrl/GetUrl.ts'
export { getFileSize } from '../GetFileSize/GetFileSize.ts'
export { getSiblingImageUris } from '../GetSiblingImageUris/GetSiblingImageUris.ts'
export { exists } from '@lvce-editor/api'
export { saveState } from '../SaveState/SaveState.ts'
export { setSavedState } from '../SetSavedState/SetSavedState.ts'
export const handleError = wrapCommand(HandleError.handleError)
export const handlePointerDown = wrapCommand(HandlePointerDown.handlePointerDown)
export const handlePointerMove = wrapCommand(HandlePointerMove.handlePointerMove)
export const handlePointerUp = wrapCommand(HandlePointerUp.handlePointerUp)
export const handleWheel = wrapCommand(HandleWheel.handleWheel)
export const reset = wrapCommand(Reset.reset)

export const revokeUrl = (url: string): void => {
  URL.revokeObjectURL(url)
}
