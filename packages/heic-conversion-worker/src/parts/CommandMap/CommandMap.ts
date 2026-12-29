import * as ConvertHeicToPreview from '../ConvertHeicToPreview/ConvertHeicToPreview.ts'

export const commandMap: Readonly<Record<string, unknown>> = {
  'ImageConversion.convertHeicToPreview': ConvertHeicToPreview.convertHeicToPreview,
}
