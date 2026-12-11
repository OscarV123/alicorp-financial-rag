import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const frontend = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const build = path.join(frontend, '.build')
const docs = path.resolve(frontend, '../docs')

// Validate the complete staged build before touching the Pages output.
for (const resource of [
  'index.html',
  'pdfjs/web/viewer.html',
  'pdfjs/build/pdf.worker.mjs',
  'assets/icon.ico',
]) {
  await fs.access(path.join(build, resource))
}

// Copy first. Never empty docs/: Python also mounts docs/pdfjs/.
await fs.cp(build, docs, { recursive: true, force: true })
await fs.writeFile(path.join(docs, '.nojekyll'), '')

// Retire only the audited legacy frontend files, after the replacement exists.
// Never remove unknown resources or the vendor PDF.js tree.
const legacyFiles = {
  css: ['index.css', 'left_panel.css', 'mid_panel.css', 'responsive.css', 'right_panel.css'],
  js: [
    'chat.js',
    'composer.js',
    'evidences.js',
    'filters.js',
    'index.js',
    'responsive.js',
    'theme.js',
    'ui.js',
  ],
}

for (const [directory, files] of Object.entries(legacyFiles)) {
  for (const file of files) await fs.rm(path.join(docs, directory, file), { force: true })
  try {
    await fs.rmdir(path.join(docs, directory))
  } catch (error) {
    if (error.code !== 'ENOTEMPTY' && error.code !== 'ENOENT') throw error
  }
}

const currentAssets = new Set(await fs.readdir(path.join(build, 'assets')))
for (const file of await fs.readdir(path.join(docs, 'assets'))) {
  if (/^index-[\w-]+\.(css|js)$/.test(file) && !currentAssets.has(file)) {
    await fs.rm(path.join(docs, 'assets', file))
  }
}

console.log(
  'Build publicado localmente en docs/. Recursos PDF.js conservados. Sin despliegue remoto.',
)
