import * as DomMatrix from '@lvce-editor/dom-matrix'
import * as WebViewStates from '../WebViewStates/WebViewStates.ts'

export const saveState = (id: number): Readonly<{ domMatrix: string }> => {
  const webView = WebViewStates.get(id)
  return {
    domMatrix: DomMatrix.stringifyDomMatrix(webView.domMatrix),
  }
}
