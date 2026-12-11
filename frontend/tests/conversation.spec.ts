import { test, expect, api, result, start } from './fixtures'

test('estado inicial en viewport y compositor compacto con expansión natural', async ({ page }) => {
  await start(page)
  for (const width of [320, 390, 768, 1440, 2560]) {
    await page.setViewportSize({ width, height: 844 })
    await expect(
      page.getByRole('heading', { name: '¿Qué quieres conocer sobre Alicorp?' }),
    ).toBeVisible()
    expect(
      await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1),
    ).toBe(true)
    const composer = await page.locator('.composer').boundingBox()
    expect(composer && composer.y + composer.height <= 844).toBe(true)
    expect(composer && composer.y + composer.height >= 780).toBe(true)
    expect(composer && composer.width <= 813).toBe(true)
    expect(composer && composer.height < 150).toBe(true)
  }
  const input = page.getByLabel('Tu pregunta de investigación')
  await page.setViewportSize({ width: 390, height: 844 })
  const initial = await input.boundingBox()
  await input.fill('Pregunta técnica de prueba sin información financiera. '.repeat(8))
  const expanded = await input.boundingBox()
  expect(expanded!.height).toBeGreaterThan(initial!.height)
  expect(expanded!.height).toBeLessThanOrEqual(161)
  await input.fill('')
  await expect.poll(async () => (await input.boundingBox())!.height).toBe(initial!.height)
})

test('estado activo, desplazamiento interno y lectura anterior sin contexto multiturno', async ({
  page,
}) => {
  const requests: Record<string, unknown>[] = []
  let release: () => void = () => {}
  const pending = new Promise<void>((resolve) => {
    release = resolve
  })
  const longAnswer = Array.from(
    { length: 24 },
    (_, i) =>
      `Párrafo técnico ${i + 1}. Documento de prueba sin información financiera. Este texto verifica el desplazamiento del área de lectura.`,
  ).join('\n\n')
  await page.route(`${api}/query`, async (route) => {
    requests.push(route.request().postDataJSON())
    if (requests.length === 2) await pending
    await route.fulfill({ json: { ...result, answer: longAnswer } })
  })
  await start(page)
  const input = page.getByLabel('Tu pregunta de investigación')
  await input.fill('Primera consulta técnica')
  await page.getByRole('button', { name: 'Investigar', exact: true }).click()
  await expect(page.getByRole('button', { name: /Explorar evidencias/ })).toBeVisible()
  await expect(page.locator('.conversation-welcome')).toHaveCount(0)
  await expect(page.locator('.suggestion-card')).toHaveCount(0)
  expect(
    await page.locator('.conversation-scroll').evaluate((el) => el.scrollHeight > el.clientHeight),
  ).toBe(true)
  expect(await page.evaluate(() => scrollY)).toBe(0)
  await input.fill('Segunda consulta independiente')
  await page.getByRole('button', { name: 'Investigar', exact: true }).click()
  await expect(page.getByText('Consultando los documentos', { exact: true })).toBeVisible()
  const viewport = page.locator('.conversation-scroll')
  await viewport.evaluate((el) => el.scrollTo({ top: 0, behavior: 'instant' }))
  await expect.poll(() => viewport.evaluate((el) => el.scrollTop)).toBe(0)
  release()
  await expect(page.getByRole('button', { name: /Explorar evidencias/ })).toHaveCount(2)
  await expect.poll(() => viewport.evaluate((el) => el.scrollTop)).toBe(0)
  expect(Object.keys(requests[1]).sort()).toEqual(['explicit_where', 'mode', 'question', 'top_k'])
  expect(requests[1].question).toBe('Segunda consulta independiente')
  await expect(page.getByRole('heading', { name: 'Primera consulta técnica' })).toBeInViewport()
  await page.getByRole('button', { name: 'Ir al final de las consultas' }).click()
  await expect
    .poll(() => viewport.evaluate((el) => el.scrollHeight - el.scrollTop - el.clientHeight))
    .toBeLessThan(5)
  await expect(page.getByRole('button', { name: 'Investigar', exact: true })).toBeInViewport()
  expect(await page.evaluate(() => scrollY)).toBe(0)
})

test('panel de filtros sin mover el compositor ni el área de conversación', async ({ page }) => {
  await start(page)
  const composerBefore = await page.locator('.composer').boundingBox()
  const viewportBefore = await page.locator('.conversation-scroll').boundingBox()
  await page.getByRole('button', { name: 'Filtros', exact: true }).click()
  await expect(page.getByRole('dialog', { name: 'Ajustes de consulta' })).toBeVisible()
  expect(
    await page.locator('.filters-dialog').evaluate((el) => getComputedStyle(el).animationName),
  ).toBe('filter-in')
  await page.getByLabel('Año documental').selectOption('2024')
  await page.getByRole('radio', { name: 'Explicativo', exact: true }).check()
  await page.getByLabel('Cantidad de evidencias', { exact: true }).fill('7')
  expect(await page.locator('.composer').boundingBox()).toEqual(composerBefore)
  expect(await page.locator('.conversation-scroll').boundingBox()).toEqual(viewportBefore)
  await page.screenshot({ path: '.audit/conversation-after-filters.png', animations: 'disabled' })
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(page.getByRole('button', { name: /^Filtros/ })).toBeFocused()
  await expect(page.locator('.composer-settings')).toContainText('Explicativo')
  await expect(page.locator('.composer-settings')).toContainText('7 evidencias')
})

test('bienvenida compacta, documentos progresivos y acción siempre visible', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 })
  await page.goto('./')
  const dialog = page.getByRole('dialog', { name: 'Acerca de la aplicación' })
  await expect(dialog).toBeVisible()
  const bounds = await dialog.boundingBox()
  expect(bounds && bounds.width <= 520 && bounds.height < 650).toBe(true)
  expect(
    await dialog.locator('.help-body').evaluate((el) => el.scrollHeight <= el.clientHeight + 1),
  ).toBe(true)
  await expect(dialog.getByText(/5 consultas por minuto y 70 por día/)).toBeVisible()
  await expect(dialog.getByText(/±3 páginas/)).toBeVisible()
  await expect(dialog.getByText(/Sin multiturno ni memoria/)).toBeVisible()
  await dialog.getByText('Ocho documentos indexados · 2022–2024', { exact: true }).click()
  await expect(dialog.locator('.indexed-documents li')).toHaveCount(8)
  await expect(dialog.getByRole('button', { name: 'Empezar a investigar' })).toBeInViewport()
  await page.setViewportSize({ width: 320, height: 568 })
  await expect(dialog.getByRole('button', { name: 'Empezar a investigar' })).toBeInViewport()
  await dialog.getByRole('button', { name: 'Empezar a investigar' }).click()
  await expect(
    page.getByText(/La fuente importa|Tu próxima conclusión|Un proyecto de Oscar/),
  ).toHaveCount(0)
})

test('vidrio en ambos temas y adaptación a altura reducida', async ({ page }) => {
  await start(page)
  for (const appearance of ['Claro', 'Oscuro']) {
    await page.getByRole('radio', { name: appearance, exact: true }).check()
    const glass = await page.locator('.composer').evaluate((el) => ({
      background: getComputedStyle(el).backgroundColor,
      blur: getComputedStyle(el).backdropFilter,
    }))
    expect(glass.blur).toContain('blur(24px)')
    expect(glass.background).toMatch(/rgba\(/)
    expect(Number(glass.background.match(/[\d.]+(?=\))/)?.[0])).toBeLessThan(1)
  }
  await page.setViewportSize({ width: 390, height: 420 })
  await expect(page.getByLabel('Tu pregunta de investigación')).toBeInViewport()
  await expect(page.getByRole('button', { name: 'Investigar', exact: true })).toBeInViewport()
  expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1)).toBe(
    true,
  )
  await page.getByRole('button', { name: 'Filtros', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'Ajustes de consulta' })
  const bounds = await dialog.boundingBox()
  expect(bounds && bounds.y >= 0 && bounds.y + bounds.height <= 420).toBe(true)
  await expect(dialog.getByRole('button', { name: 'Listo', exact: true })).toBeInViewport()
})
