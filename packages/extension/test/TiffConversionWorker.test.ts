import { beforeEach, expect, jest, test } from '@jest/globals'
import * as HeicConversionWorker from '../src/parts/HeicConversionWorker/HeicConversionWorker.ts'
import * as TiffConversionWorker from '../src/parts/TiffConversionWorker/TiffConversionWorker.ts'

const invoke = jest.fn<(method: string, ...params: readonly unknown[]) => Promise<unknown>>()
const createRpc = jest.fn<(options: { readonly id: string }) => Promise<{ readonly invoke: typeof invoke }>>()

beforeEach(() => {
  jest.resetAllMocks()
  createRpc.mockResolvedValue({ invoke })
  TiffConversionWorker.state.createRpc = createRpc
  TiffConversionWorker.state.rpcPromise = undefined
  HeicConversionWorker.state.createRpc = createRpc
  HeicConversionWorker.state.rpcPromise = undefined
})

test('does not create the TIFF worker before conversion is requested', () => {
  expect(createRpc).not.toHaveBeenCalled()
})

test('lazily creates the TIFF worker with its own id and reuses it across conversions', async () => {
  const tiff = new Blob(['tiff'], { type: 'image/tiff' })
  const png = new Blob(['png'], { type: 'image/png' })
  invoke.mockResolvedValueOnce(png).mockResolvedValueOnce(png)

  await expect(TiffConversionWorker.convertTiffToPng(tiff)).resolves.toBe(png)
  await expect(TiffConversionWorker.convertTiffToPng(tiff)).resolves.toBe(png)

  expect(createRpc).toHaveBeenCalledTimes(1)
  expect(createRpc).toHaveBeenCalledWith({
    id: 'builtin.media-preview.tiff-conversion-worker',
  })
  expect(invoke).toHaveBeenCalledTimes(2)
  expect(invoke).toHaveBeenCalledWith('ImageConversion.convertTiffToPng', tiff)
})

test('does not create the HEIC worker when converting TIFF', async () => {
  const tiff = new Blob(['tiff'], { type: 'image/tiff' })
  invoke.mockResolvedValueOnce(new Blob(['png'], { type: 'image/png' }))

  await TiffConversionWorker.convertTiffToPng(tiff)

  expect(createRpc).toHaveBeenCalledTimes(1)
  expect(createRpc).not.toHaveBeenCalledWith({
    id: 'builtin.media-preview.heic-conversion-worker',
  })
  expect(HeicConversionWorker.state.rpcPromise).toBeUndefined()
})
