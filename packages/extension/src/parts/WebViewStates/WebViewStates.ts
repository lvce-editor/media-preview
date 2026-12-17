import type { WebView } from '../WebView/WebView.ts'

const webViews = Object.create(null)

export const set = (id: number, preview: WebView): void => {
  webViews[id] = preview
}

export const get = (id: number): WebView => {
  return webViews[id]
}

export const remove = (id: number): void => {
  delete webViews[id]
}

export const clear = (): void => {
  for (const key of Object.keys(webViews)) {
    delete webViews[key]
  }
}
