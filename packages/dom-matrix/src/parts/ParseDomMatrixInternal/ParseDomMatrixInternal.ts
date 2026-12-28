import * as DomMatrix from '../DomMatrix/DomMatrix.ts'


const toNumber = (a: string): number => {
  const value = Number(a)
  return value

}

const isBadNumber = (a: number): boolean => {
  return Number.isNaN(a)
}

export const parseDomMatrixInternal = (innerString: string): DOMMatrixReadOnly => {
  const parts = innerString.split(', ')
  if (parts.length !== 6) {
    return DomMatrix.create()
  }
  const nums = parts.map(toNumber)
  const hasBadNumber = nums.some(isBadNumber)
  if (hasBadNumber) {
    return DomMatrix.create()
  }

  return new DOMMatrixReadOnly(nums)
}
