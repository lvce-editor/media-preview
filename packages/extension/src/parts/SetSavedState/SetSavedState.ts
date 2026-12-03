import * as DomMatrix from '@lvce-editor/dom-matrix'
import type { WebView } from '../WebView/WebView.ts'
import * as WebViewStates from '../WebViewStates/WebViewStates.ts'

const getSavedDomMatrix = (savedState: unknown): DOMMatrixReadOnly => {
  if (
    savedState &&
    typeof savedState === 'object' &&
    'domMatrix' in savedState &&
    typeof savedState.domMatrix === 'string' &&
    savedState.domMatrix
  ) {
    return DomMatrix.parseDomMatrix(savedState.domMatrix)
  }
  return DomMatrix.create()
}

export const setSavedState = (id: number, savedState: unknown): void => {
  const webView = WebViewStates.get(id)
  const domMatrix = getSavedDomMatrix(savedState)
  const newWebView: WebView = {
    ...webView,
    domMatrix,
  }
  WebViewStates.set(id, newWebView)
}
