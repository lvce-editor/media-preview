import { exportStatic } from '@lvce-editor/shared-process'
import { cp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import path, { join } from 'node:path'
import { root } from './root.ts'

await import('./build.ts')

await cp(path.join(root, 'dist'), path.join(root, 'dist2'), {
  recursive: true,
  force: true,
})

const { commitHash } = await exportStatic({
  extensionPath: 'packages/extension',
  testPath: 'packages/e2e',
  root,
})

// Electron-only tests (`*.electron.ts`) run in the Electron e2e job; the static site must not publish them.
const electronOnlyTestRegex = /\.electron\.(js|ts)$/
const testSrcDirents = await readdir(join(root, 'packages', 'e2e', 'src'))
const electronOnlyTestNames = testSrcDirents.filter((dirent) => electronOnlyTestRegex.test(dirent)).map((dirent) => dirent.replace(/\.(js|ts)$/, ''))

const removeElectronOnlyTests = async (testsPath: string, testSrcPath: string): Promise<void> => {
  for (const name of electronOnlyTestNames) {
    await rm(join(testsPath, `${name}.html`), { force: true })
    await rm(join(testSrcPath, `${name}.js`), { force: true })
    await rm(join(testSrcPath, `${name}.ts`), { force: true })
  }
  const overviewPath = join(testsPath, 'index.html')
  const overview = await readFile(overviewPath, 'utf8')
  const lines = overview.split('\n').filter((line) => !electronOnlyTestNames.some((name) => line.includes(`href="./${name}.html"`)))
  await writeFile(overviewPath, lines.join('\n'))
}

await removeElectronOnlyTests(
  join(root, 'dist', commitHash, 'tests'),
  join(root, 'dist', commitHash, 'packages', 'extension-host-worker-tests', 'src'),
)
await removeElectronOnlyTests(join(root, 'dist', 'tests'), join(root, 'dist', commitHash, 'packages', 'extension-host-worker-tests', 'src'))

await cp(path.join(root, 'dist2'), path.join(root, 'dist', commitHash, 'extensions', 'builtin.media-preview'), {
  recursive: true,
  force: true,
})

await rm(join(root, 'dist', commitHash, 'playground'), { recursive: true, force: true })
await cp(join(root, 'packages', 'e2e', 'files'), join(root, 'dist', commitHash, 'playground'), {
  recursive: true,
})

const dirents = await readdir(join(root, 'dist', commitHash, 'playground'))
const fileMap = dirents.map((dirent) => `/playground/${dirent}`)
await writeFile(join(root, 'dist', commitHash, 'config', 'fileMap.json'), JSON.stringify(fileMap, null, 2) + '\n')
