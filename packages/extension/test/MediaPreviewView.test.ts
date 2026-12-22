import { expect, test } from '@jest/globals'
import { view, viewId } from '../src/parts/MediaPreviewView/MediaPreviewView.ts'

test('contributes a virtual dom media preview view', () => {
  expect(view.id).toBe(viewId)
  expect(view.kind).toBe('virtualDom')
  expect(view.create).toBeDefined()
  expect(view.eventListeners?.find((listener) => listener.name === 'handleMediaPreviewImageLoad')?.params).toStrictEqual([
    'handleMediaPreviewImageLoad',
    'event.currentTarget.dataset.sourceUrl',
    'event.currentTarget.naturalWidth',
    'event.currentTarget.naturalHeight',
  ])
  expect(view.eventListeners?.map((listener) => listener.name)).toStrictEqual([
    'handleMediaPreviewImageError',
    'handleMediaPreviewImageLoad',
    'handleOpenInTextEditor',
    'handleMediaPreviewKeyDown',
    'handleMediaPreviewPointerDown',
    'handleMediaPreviewPointerMove',
    'handleMediaPreviewPointerUp',
    'handleMediaPreviewWheel',
  ])
  expect(view.eventListeners?.find((listener) => listener.name === 'handleMediaPreviewImageError')?.params).toStrictEqual([
    'handleMediaPreviewImageError',
    'event.currentTarget.dataset.sourceUrl',
  ])
  const wheelListener = view.eventListeners?.find((listener) => listener.name === 'handleMediaPreviewWheel')
  expect(wheelListener?.params).toStrictEqual([
    'handleMediaPreviewWheel',
    'event.deltaY',
    'event.deltaMode',
    'event.currentTarget.clientWidth',
    'event.currentTarget.clientHeight',
    'event.currentTarget.ownerDocument.defaultView.devicePixelRatio',
  ])
  expect(wheelListener?.passive).toBe(true)
  expect(wheelListener?.preventDefault).toBeUndefined()
  expect(view.eventListeners?.find((listener) => listener.name === 'handleMediaPreviewKeyDown')?.params).toStrictEqual([
    'handleMediaPreviewKeyDown',
    'event.key',
  ])
})
