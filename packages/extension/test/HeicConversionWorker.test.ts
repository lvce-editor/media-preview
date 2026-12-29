import { beforeEach, expect, jest, test } from '@jest/globals'
import * as HeicConversionWorker from '../src/parts/HeicConversionWorker/HeicConversionWorker.ts'
import * as TiffConversionWorker from '../src/parts/TiffConversionWorker/TiffConversionWorker.ts'

const invoke = jest.fn<(method: string, ...params: readonly unknown[]) => Promise<unknown>>()
const createRpc = jest.fn<(options: { readonly id: string }) => Promise<{ readonly invoke: typeof invoke }>>()
const options = {
  previewMaxDimension: 2048,
  webpQuality: 0.9,
}

beforeEach(() => {
  jest.resetAllMocks()
  createRpc.mockResolvedValue({ invoke })
  HeicConversionWorker.state.createRpc = createRpc
  HeicConversionWorker.state.rpcPromise = undefined
  TiffConversionWorker.state.createRpc = createRpc
  TiffConversionWorker.state.rpcPromise = undefined
})

test('does not create the HEIC worker before conversion is requested', () => {
  expect(createRpc).not.toHaveBeenCalled()
})

test('lazily creates the HEIC worker with its own id and reuses it across conversions', async () => {
  const heic = new Blob(['heic'], { type: 'image/heic' })
  const converted = {
    blob: new Blob(['png'], { type: 'image/png' }),
    height: 1536,
    originalHeight: 3072,
    originalWidth: 4096,
    width: 2048,
  }
  invoke.mockResolvedValueOnce(converted).mockResolvedValueOnce(converted)

  await expect(HeicConversionWorker.convertHeicToPreview(heic, 'preview', options)).resolves.toBe(converted)
  await expect(HeicConversionWorker.convertHeicToPreview(heic, 'full', options)).resolves.toBe(converted)

  expect(createRpc).toHaveBeenCalledTimes(1)
  expect(createRpc).toHaveBeenCalledWith({
    id: 'builtin.media-preview.heic-conversion-worker',
  })
  expect(invoke).toHaveBeenCalledTimes(2)
  expect(invoke).toHaveBeenCalledWith('ImageConversion.convertHeicToPreview', heic, 'preview', options)
  expect(invoke).toHaveBeenCalledWith('ImageConversion.convertHeicToPreview', heic, 'full', options)
})

test('does not invoke the TIFF worker when converting HEIC', async () => {
  const heic = new Blob(['heic'], { type: 'image/heic' })
  invoke.mockResolvedValueOnce({})

  await HeicConversionWorker.convertHeicToPreview(heic, 'preview', options)

  expect(createRpc).toHaveBeenCalledTimes(1)
  expect(createRpc).not.toHaveBeenCalledWith({
    id: 'builtin.media-preview.tiff-conversion-worker',
  })
  expect(TiffConversionWorker.state.rpcPromise).toBeUndefined()
})
