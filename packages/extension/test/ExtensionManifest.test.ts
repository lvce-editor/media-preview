import { expect, test } from '@jest/globals'
import { existsSync, readFileSync } from 'node:fs'

interface ExtensionManifest {
  readonly configuration: Readonly<Record<string, { readonly default: unknown; readonly type: string }>>
  readonly icon: string
  readonly rpc: readonly { readonly id: string; readonly name: string; readonly url: string }[]
  readonly workerName: string
}

const manifestUrl = new URL('../extension.json', import.meta.url)
const manifest = JSON.parse(readFileSync(manifestUrl, 'utf8')) as ExtensionManifest

test('uses the media preview worker name', () => {
  expect(manifest.workerName).toBe('Media Preview Worker')
})

test('defines HEIC conversion caching as disabled by default', () => {
  expect(manifest.configuration['mediaPreview.cachingEnabled']).toStrictEqual(
    expect.objectContaining({
      default: false,
      type: 'boolean',
    }),
  )
})

test('declares separate HEIC and TIFF conversion workers', () => {
  expect(manifest.rpc).toStrictEqual([
    expect.objectContaining({
      id: 'builtin.media-preview.heic-conversion-worker',
      url: 'dist/heicConversionWorkerMain.js',
    }),
    expect.objectContaining({
      id: 'builtin.media-preview.tiff-conversion-worker',
      url: 'dist/tiffConversionWorkerMain.js',
    }),
  ])
})

test('declares an icon that exists in the extension media directory', () => {
  expect(manifest.icon).toBe('media/icon.svg')
  expect(existsSync(new URL(`../${manifest.icon}`, import.meta.url))).toBe(true)
})
