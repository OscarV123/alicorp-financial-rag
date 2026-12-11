import { test as base, expect } from '@playwright/test'
import { API_BASE_URL } from '../src/lib/api'

// Technical fixtures only. No financial values, no requests to the live service.
export const api = API_BASE_URL
export const docId = 'ReporteNoAuditado_4T-2024'
export const result = {
  answer: `**Respuesta de prueba técnica.** No contiene información financiera. Fuente: ${docId}, Pág. 2`,
  evidences: [
    {
      chunk_id: 'test-chunk-1',
      text: 'Fragmento de prueba técnica para verificar la trazabilidad. Sin datos financieros.',
      distance: 0.2,
      metadata: {
        doc_id: docId,
        page_number: 2,
        year: '2024',
        document_type: 'Reporte de resultados',
      },
    },
  ],
}

export function technicalPdf() {
  const objects: string[] = []
  objects.push('<< /Type /Catalog /Pages 2 0 R >>')
  objects.push('<< /Type /Pages /Kids [4 0 R 6 0 R 8 0 R 10 0 R] /Count 4 >>')
  objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>')
  for (let page = 1; page <= 4; page++) {
    const content = `BT /F1 18 Tf 50 740 Td (PRUEBA TECNICA - SIN DATOS FINANCIEROS) Tj 0 -40 Td (Pagina ${page}) Tj ET`
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents ${objects.length + 2} 0 R >>`,
    )
    objects.push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`)
  }
  let text = '%PDF-1.4\n'
  const offsets = [0]
  objects.forEach((object, index) => {
    offsets.push(Buffer.byteLength(text))
    text += `${index + 1} 0 obj\n${object}\nendobj\n`
  })
  const xref = Buffer.byteLength(text)
  text += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`
  text += offsets
    .slice(1)
    .map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`)
    .join('')
  text += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`
  return Buffer.from(text)
}

export const test = base.extend<{ safeNetwork: void }>({
  safeNetwork: [
    async ({ page, baseURL }, use) => {
      await page.route(`${api}/**`, async (route) => {
        const url = new URL(route.request().url())
        if (url.pathname.startsWith('/pdfjs/')) {
          const response = await page.request.get(`${baseURL}${url.pathname.slice(1)}${url.search}`)
          await route.fulfill({ response })
        } else if (url.pathname.startsWith('/abrir-pdf/')) {
          await route.fulfill({ contentType: 'application/pdf', body: technicalPdf() })
        } else {
          await route.abort('blockedbyclient')
        }
      })
      await use()
    },
    { auto: true },
  ],
})

export { expect }
export async function start(page: import('@playwright/test').Page) {
  await page.goto('./')
  await page.getByRole('button', { name: 'Empezar a investigar' }).click()
  await expect(page.getByRole('dialog')).toBeHidden()
}
