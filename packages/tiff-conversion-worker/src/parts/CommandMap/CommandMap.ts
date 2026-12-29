import * as ConvertTiffToPng from '../ConvertTiffToPng/ConvertTiffToPng.ts'

export const commandMap: Readonly<Record<string, unknown>> = {
  'ImageConversion.convertTiffToPng': ConvertTiffToPng.convertTiffToPng,
}
