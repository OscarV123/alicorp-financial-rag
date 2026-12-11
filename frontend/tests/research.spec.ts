import { test, expect, api, result, docId, start } from './fixtures'

test('validación, sugerencias, filtros y contrato de consulta', async ({ page }) => {
  const requests: unknown[] = []
  await page.route(`${api}/query`, (route) => {
    requests.push(route.request().postDataJSON())
    return route.fulfill({ json: result })
  })
  await start(page)
  await expect(page.getByRole('button', { name: 'Investigar', exact: true })).toBeDisabled()
  await page.getByLabel('Tu pregunta de investigación').fill(' '.repeat(20))
  await expect(page.getByRole('button', { name: 'Investigar', exact: true })).toBeDisabled()
  await page.getByLabel('Tu pregunta de investigación').fill('a'.repeat(520))
  await expect(page.getByLabel('Tu pregunta de investigación')).toHaveValue('a'.repeat(500))
  await page.getByRole('button', { name: 'Resultados del trimestre', exact: false }).click()
  await expect(page.getByLabel('Tu pregunta de investigación')).toHaveValue(/volumen total/)
  await page.getByRole('button', { name: 'Filtros', exact: true }).click()
  await page.getByLabel('Año documental').selectOption('2024')
  await expect(page.getByLabel('Tipo de documento').locator('option')).toHaveCount(3)
  await page.getByLabel('Tipo de documento').selectOption('Reporte de resultados')
  await page.getByLabel('Año documental').selectOption('2022')
  await expect(page.getByLabel('Tipo de documento')).toHaveValue('')
  await page.getByLabel('Año documental').selectOption('2024')
  await page.getByLabel('Tipo de documento').selectOption('Reporte de resultados')
  await page.getByRole('radio', { name: 'Explicativo', exact: true }).check()
  await page.getByLabel('Cantidad de evidencias', { exact: true }).fill('10')
  await expect(page.getByLabel('Aumentar evidencias')).toBeDisabled()
  await page.getByLabel('Reducir evidencias').click()
  await page.getByRole('button', { name: 'Listo', exact: true }).click()
  await expect(page.getByRole('dialog')).toBeHidden()
  await page.getByLabel('Tu pregunta de investigación').fill('  Pregunta   de prueba  ')
  await page.getByRole('button', { name: 'Investigar', exact: true }).click()
  await expect(page.getByText('Respuesta de prueba técnica.', { exact: true })).toBeVisible()
  expect(requests).toEqual([
    {
      question: 'Pregunta de prueba',
      top_k: 9,
      explicit_where: { year: '2024', document_type: 'Reporte de resultados' },
      mode: 'explanatory',
    },
  ])
  await expect(page.getByLabel('Tu pregunta de investigación')).toHaveValue('')
  await expect(page.getByRole('button', { name: 'Explorar evidencias' })).toBeVisible()
})

test('carga real sin progreso simulado ni envíos duplicados', async ({ page }) => {
  let release: () => void = () => {}
  const waiting = new Promise<void>((resolve) => {
    release = resolve
  })
  let calls = 0
  await page.route(`${api}/query`, async (route) => {
    calls++
    await waiting
    await route.fulfill({ json: result })
  })
  await start(page)
  await page.getByLabel('Tu pregunta de investigación').fill('Consulta técnica independiente')
  await page.getByRole('button', { name: 'Investigar', exact: true }).click()
  await expect(page.getByText('Consultando los documentos', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Consultando', exact: true })).toBeDisabled()
  await expect(page.getByLabel('Tu pregunta de investigación')).toBeEnabled()
  await expect(page.getByLabel('Tu pregunta de investigación')).toHaveValue('')
  await expect(page.locator('#query-count')).toHaveText('0/500')
  await page.getByLabel('Tu pregunta de investigación').fill('Borrador de la siguiente consulta')
  release()
  await expect(page.getByText('Respuesta de prueba técnica.', { exact: true })).toBeVisible()
  await expect(page.getByLabel('Tu pregunta de investigación')).toHaveValue(
    'Borrador de la siguiente consulta',
  )
  expect(calls).toBe(1)
})

test('evidencias por respuesta, Markdown seguro y consulta sin evidencias', async ({ page }) => {
  let count = 0
  await page.route(`${api}/query`, (route) => {
    count++
    return route.fulfill({
      json:
        count === 1
          ? result
          : {
              answer:
                '**Segunda prueba técnica**\n\n<script>window.hacked=true</script><img src=x onerror="window.hacked=true">\n\n[Enlace inseguro](javascript:alert(1))',
              evidences: [],
            },
    })
  })
  await start(page)
  await page.getByLabel('Tu pregunta de investigación').fill('Primera pregunta técnica')
  await page.getByRole('button', { name: 'Investigar', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Explorar evidencias' })).toBeVisible()
  await page.getByLabel('Tu pregunta de investigación').fill('Segunda pregunta técnica')
  await page.getByRole('button', { name: 'Investigar', exact: true }).click()
  await expect(page.getByText('No se recuperaron evidencias para esta consulta.')).toBeVisible()
  await expect(
    page.locator(
      '.answer-content script, .answer-content img, .answer-content a[href^="javascript:"]',
    ),
  ).toHaveCount(0)
  await page.getByRole('button', { name: 'Explorar evidencias' }).click()
  await expect(
    page.getByRole('dialog').getByText('Primera pregunta técnica', { exact: true }),
  ).toBeVisible()
  await page.getByText('Leer fragmento recuperado').click()
  await expect(page.getByText(result.evidences[0].text)).toBeVisible()
  await page.getByRole('button', { name: 'Cerrar ventana', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Explorar evidencias' })).toBeFocused()
})

test('cita, PDF.js real con PDF técnico, worker y navegación', async ({ page }) => {
  await page.route(`${api}/query`, (route) => route.fulfill({ json: result }))
  await start(page)
  await page.getByLabel('Tu pregunta de investigación').fill('Prueba técnica de citas')
  await page.getByRole('button', { name: 'Investigar', exact: true }).click()
  await page.getByRole('link', { name: /Reporte de resultados.*Pág. 2/ }).click()
  await expect(page.getByLabel('Página', { exact: true })).toHaveValue('2')
  await expect(page.getByRole('link', { name: 'Abrir en otra pestaña' })).toHaveAttribute(
    'href',
    /#page=2$/,
  )
  const frame = page.frameLocator('iframe')
  await expect(frame.locator('#viewer .page[data-page-number="2"]')).toBeVisible({
    timeout: 20_000,
  })
  await expect(frame.locator('#pageNumber')).toHaveValue('2')
  await page.getByRole('button', { name: 'Página siguiente' }).click()
  await expect(page.getByLabel('Página', { exact: true })).toHaveValue('3')
  await expect(frame.locator('#pageNumber')).toHaveValue('3')
  await page.getByLabel('Página', { exact: true }).fill('1')
  await page.getByRole('button', { name: 'Ir', exact: true }).click()
  await expect(frame.locator('#pageNumber')).toHaveValue('1')
  await expect(page.getByRole('button', { name: 'Página anterior' })).toBeDisabled()
  await expect(page.locator('iframe')).toHaveAttribute(
    'src',
    new RegExp(`${encodeURIComponent(`/abrir-pdf/${docId}.pdf`)}#page=1$`),
  )
})

for (const scenario of [
  {
    name: 'límite por minuto',
    status: 429,
    body: { detail: 'Too many requests per minute' },
    text: /5 por minuto y 70 por día/,
  },
  {
    name: 'límite diario',
    status: 429,
    body: { detail: 'Too many requests per day' },
    text: /límite de 70 consultas por día/,
  },
  { name: 'error de validación', status: 422, body: {}, text: /consulta no es válida/ },
  {
    name: 'error de servidor no JSON',
    status: 500,
    body: 'Error',
    text: /servidor no pudo procesar/,
  },
  { name: 'respuesta no válida', status: 200, body: { wrong: true }, text: /respuesta no válida/ },
  { name: 'sin conexión', status: 0, body: {}, text: /No se pudo conectar/ },
]) {
  test(`recuperación: ${scenario.name}`, async ({ page }) => {
    await page.route(`${api}/query`, (route) =>
      scenario.status
        ? route.fulfill({
            status: scenario.status,
            body: typeof scenario.body === 'string' ? scenario.body : JSON.stringify(scenario.body),
            contentType: 'application/json',
          })
        : route.abort('internetdisconnected'),
    )
    await start(page)
    await page.getByLabel('Tu pregunta de investigación').fill('Pregunta que debe conservarse')
    await page.getByRole('button', { name: 'Investigar', exact: true }).click()
    await expect(page.getByRole('alert')).toContainText(scenario.text)
    await expect(page.getByLabel('Tu pregunta de investigación')).toHaveValue('')
    await expect(page.getByRole('button', { name: 'Investigar', exact: true })).toBeDisabled()
    await page.getByRole('button', { name: 'Recuperar pregunta', exact: true }).click()
    await expect(page.getByLabel('Tu pregunta de investigación')).toHaveValue(
      'Pregunta que debe conservarse',
    )
    await expect(page.getByRole('button', { name: 'Investigar', exact: true })).toBeEnabled()
  })
}
