import { mkdir, rm, symlink, writeFile } from 'node:fs/promises'
import path from 'node:path'

const root = process.cwd()
const nodeModules = path.join(root, 'node_modules')
const loader = path.join(nodeModules, 'repro-native-loader')
const linuxNative = path.join(nodeModules, 'repro-native-loader-linux-x64')
const winNative = path.join(nodeModules, 'repro-native-loader-win32-x64')

await mkdir(loader, { recursive: true })
await mkdir(linuxNative, { recursive: true })
await rm(winNative, { recursive: true, force: true })

await writeFile(
  path.join(loader, 'package.json'),
  JSON.stringify(
    {
      name: 'repro-native-loader',
      version: '1.0.0',
      main: 'index.js',
      optionalDependencies: {
        'repro-native-loader-linux-x64': '1.0.0',
        'repro-native-loader-win32-x64': '1.0.0',
      },
    },
    null,
    2,
  ),
)

await writeFile(
  path.join(loader, 'index.js'),
  `try {
  module.exports = require('repro-native-loader-win32-x64')
} catch {}

module.exports = require('repro-native-loader-linux-x64')
`,
)

await writeFile(
  path.join(linuxNative, 'package.json'),
  JSON.stringify(
    {
      name: 'repro-native-loader-linux-x64',
      version: '1.0.0',
      main: 'index.js',
    },
    null,
    2,
  ),
)

await writeFile(
  path.join(linuxNative, 'index.js'),
  `module.exports = 'native binary placeholder'
`,
)

await symlink(
  '../.pnpm/repro-native-loader-win32-x64@1.0.0/node_modules/repro-native-loader-win32-x64',
  winNative,
)

console.log('fixture ready')
