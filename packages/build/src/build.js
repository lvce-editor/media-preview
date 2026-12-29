import { packageExtension, bundleJs } from '@lvce-editor/package-extension'
import fs, { readFileSync } from 'node:fs'
import path, { join } from 'node:path'
import { root } from './root.js'

const extension = path.join(root, 'packages', 'extension')

fs.rmSync(join(root, 'dist'), { recursive: true, force: true })

fs.mkdirSync(path.join(root, 'dist'))

const packageJson = JSON.parse(readFileSync(join(extension, 'package.json')).toString())
delete packageJson.xo
delete packageJson.jest
delete packageJson.prettier
delete packageJson.devDependencies

fs.writeFileSync(join(root, 'dist', 'package.json'), JSON.stringify(packageJson, null, 2) + '\n')
fs.copyFileSync(join(root, 'README.md'), join(root, 'dist', 'README.md'))
fs.copyFileSync(join(root, 'LICENSE'), join(root, 'dist', 'LICENSE'))
fs.copyFileSync(join(extension, 'extension.json'), join(root, 'dist', 'extension.json'))
fs.cpSync(join(extension, 'media'), join(root, 'dist', 'media'), {
  recursive: true,
})

const extensionBundlePath = join(root, 'dist', 'dist', 'mediaPreviewMain.js')
const heicConversionWorkerBundlePath = join(root, 'dist', 'dist', 'heicConversionWorkerMain.js')
const tiffConversionWorkerBundlePath = join(root, 'dist', 'dist', 'tiffConversionWorkerMain.js')
await Promise.all([
  bundleJs(join(extension, 'src', 'mediaPreviewMain.ts'), extensionBundlePath, false),
  bundleJs(join(root, 'packages', 'heic-conversion-worker', 'src', 'heicConversionWorkerMain.ts'), heicConversionWorkerBundlePath, false),
  bundleJs(join(root, 'packages', 'tiff-conversion-worker', 'src', 'tiffConversionWorkerMain.ts'), tiffConversionWorkerBundlePath, false),
])

await packageExtension({
  highestCompression: true,
  inDir: join(root, 'dist'),
  outFile: join(root, 'extension.tar.br'),
})
