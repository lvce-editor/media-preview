import { isElectron } from './_isElectron.ts'

// Electron test pages resolve test assets to lvce://-/remote/... URLs, which the media preview cannot read.
// Browser runs keep the resolved URL. Electron runs open the equivalent absolute file path instead.
export const getFixtureUri = (relativePath: string): string => {
  const uri = import.meta.resolve(relativePath)
  if (!isElectron()) {
    return uri
  }
  return decodeURIComponent(new URL(uri).pathname).replace(/^\/remote/, '')
}
