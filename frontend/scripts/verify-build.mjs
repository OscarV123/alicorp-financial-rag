import fs from 'node:fs/promises'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'

const frontend = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const docs = path.resolve(frontend, '../docs')
const hash = (data) => createHash('sha256').update(data).digest('hex')
let count = 0
async function verify(directory, relative = '') {
  for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
    const resource = path.join(relative, entry.name)
    if (entry.isDirectory()) await verify(path.join(directory, entry.name), resource)
    else {
      const [source, output] = await Promise.all([
        fs.readFile(path.join(directory, entry.name)),
        fs.readFile(path.join(docs, resource)),
      ])
      if (hash(source) !== hash(output)) throw new Error(`Recurso modificado: ${resource}`)
      count++
    }
  }
}
await verify(path.join(frontend, 'public'))
const html = await fs.readFile(path.join(docs, 'index.html'), 'utf8')
const references = [...html.matchAll(/(?:src|href)="(\/alicorp-financial-rag\/[^"?#]+)"/g)].map(
  (match) => match[1],
)
if (
  !references.some((ref) => ref.endsWith('.js')) ||
  !references.some((ref) => ref.endsWith('.css'))
)
  throw new Error('Faltan los bundles de producción bajo el subdirectorio de Pages.')
for (const ref of references)
  await fs.access(path.join(docs, ref.slice('/alicorp-financial-rag/'.length)))
await fs.access(path.join(docs, '.nojekyll'))
console.log(
  `${count} recursos estáticos idénticos (SHA-256). Referencias de producción y .nojekyll verificados.`,
)
