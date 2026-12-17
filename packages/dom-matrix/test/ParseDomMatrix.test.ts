import { beforeAll, expect, test } from '@jest/globals'
import * as DomMatrix from '../src/index.js'

beforeAll(() => {
  // workaround for jsdom not supporting DOMMatrixReadonly
  globalThis.DOMMatrixReadOnly = class {
    a: number
    b: number
    c: number
    d: number
    e: number
    f: number

    constructor([a = 1, b = 0, c = 0, d = 1, e = 0, f = 0]: readonly number[] = []) {
      this.a = a
      this.b = b
      this.c = c
      this.d = d
      this.e = e
      this.f = f
    }

    translate(deltaX = 0, deltaY = 0): DOMMatrixReadOnly {
      return new DOMMatrixReadOnly([this.a, this.b, this.c, this.d, this.e + this.a * deltaX, this.f + this.d * deltaY])
    }
  } as unknown as typeof DOMMatrixReadOnly

  globalThis.DOMMatrix = class {
    a: number
    b: number
    c: number
    d: number
    e: number
    f: number
    constructor([a = 1, b = 0, c = 0, d = 1, e = 0, f = 0]: readonly number[] = []) {
      this.a = a
      this.b = b
      this.c = c
      this.d = d
      this.e = e
      this.f = f
    }

    translateSelf(deltaX = 0, deltaY = 0): this {
      this.e += deltaX * this.a
      this.f += deltaY * this.d
      return this
    }

    translate(deltaX: number, deltaY: number): DOMMatrix {
      return new DOMMatrix([this.a, this.b, this.c, this.d, this.e + this.a * deltaX, this.f + this.d * deltaY])
    }

    scaleSelf(scaleX = 1, scaleY = scaleX): this {
      this.a *= scaleX
      this.d *= scaleY
      return this
    }

    multiplySelf(domMatrix: Readonly<DOMMatrix>): this {
      const newA = this.a * domMatrix.a + this.b * domMatrix.c
      const newB = this.a * domMatrix.b + this.b * domMatrix.d
      const newC = this.c * domMatrix.a + this.d * domMatrix.c
      const newD = this.c * domMatrix.b + this.d * domMatrix.d
      const newE = this.e * domMatrix.a + this.f * domMatrix.c
      const newF = this.e * domMatrix.b + this.f * domMatrix.d
      this.a = newA
      this.b = newB
      this.c = newC
      this.d = newD
      this.e = newE
      this.f = newF
      return this
    }
  } as unknown as typeof DOMMatrix
})

test.each([' matrix(1, 0, 0, 1, 154, 160)', 'matrix(1, 0, 0, 1, 154, 160) ', 'matrix(1, 0, 0, 1, 154)', 'matrix(NaN, NaN, NaN, NaN, NaN, NaN)'])(
  'uses identity for an invalid transform %s',
  (domMatrixString) => {
    const parsed = DomMatrix.parseDomMatrix(domMatrixString)
    expect(parsed).toMatchObject({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 })
  },
)

test('parseDomMatrix', () => {
  const domMatrixString = 'matrix(1, 0, 0, 1, 154, 160)'
  const parsed = DomMatrix.parseDomMatrix(domMatrixString)
  expect(parsed.a).toBe(1)
  expect(parsed.b).toBe(0)
  expect(parsed.c).toBe(0)
  expect(parsed.d).toBe(1)
  expect(parsed.e).toBe(154)
  expect(parsed.f).toBe(160)
})
