import { traceNodeModules } from 'nf3'

await traceNodeModules(['./entry.mjs'], {
  rootDir: process.cwd(),
  outDir: './out',
  writePackageJson: false,
})

console.log('trace succeeded')
