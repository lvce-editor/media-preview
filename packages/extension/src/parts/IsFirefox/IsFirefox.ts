interface NavigatorWithUserAgentData extends Navigator {
  readonly userAgentData?: { readonly brands?: readonly string[] }
}

export const getIsFirefox = (): boolean => {
  if (typeof navigator === 'undefined') {
    return false
  }
  const { userAgentData } = navigator as NavigatorWithUserAgentData
  if (userAgentData?.brands) {
    return userAgentData.brands.includes('Firefox')
  }
  return navigator.userAgent.toLowerCase().includes('firefox')
}
