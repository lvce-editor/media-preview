import { beforeEach, expect, jest, test } from '@jest/globals'
import { getFileSizeWithDependency } from '../src/parts/GetFileSize/GetFileSize.ts'

const readFileAsBlob = jest.fn<(uri: string) => Promise<Blob>>()

beforeEach(() => {
  jest.resetAllMocks()
})

test.each([
  ['file:///workspace/image.png', 'file:///workspace/image.png'],
  ['html:///workspace/image.png', 'html:///workspace/image.png'],
  ['/workspace/image.png', 'file:///workspace/image.png'],
  ['C:\\workspace\\image.png', 'file:///C:/workspace/image.png'],
])('returns the blob size for %s', async (uri, expectedUri) => {
  readFileAsBlob.mockResolvedValue(new Blob(['hello']))

  await expect(getFileSizeWithDependency(uri, readFileAsBlob)).resolves.toBe(5)
  expect(readFileAsBlob).toHaveBeenCalledWith(expectedUri)
})

test('returns zero when the image cannot be read', async () => {
  readFileAsBlob.mockRejectedValue(new Error('File not found'))

  await expect(getFileSizeWithDependency('file:///workspace/missing.png', readFileAsBlob)).resolves.toBe(0)
})
