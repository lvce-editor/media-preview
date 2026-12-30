// Electron test pages identify themselves in the user agent; browser runs do not.
export const isElectron = (): boolean => {
  return navigator.userAgent.includes('Electron/')
}
