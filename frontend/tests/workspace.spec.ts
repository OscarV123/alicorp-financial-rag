import { test, expect, api, result, start } from './fixtures'

test('catálogo, búsqueda, selección y enlaces externos originales', async ({ page }) => {
  await start(page)
  await page.getByRole('button', { name: 'Explorar biblioteca' }).click()
  await expect(page.getByRole('dialog').getByRole('listitem')).toHaveCount(8)
  await page.getByLabel('Año del catálogo').selectOption('2023')
  await expect(page.getByRole('dialog').getByRole('listitem')).toHaveCount(3)
  await page.getByLabel('Buscar documentos').fill('emisión')
  await expect(page.getByRole('dialog').getByRole('listitem')).toHaveCount(1)
  await page.getByLabel('Buscar documentos').fill('inexistente')
  await expect(page.getByRole('status').filter({ hasText: 'No hay documentos' })).toBeVisible()
  await page.getByLabel('Buscar documentos').fill('emisión')
  await page.getByRole('button', { name: /Emisión de valores/ }).click()
  await expect(page.locator('iframe')).toHaveAttribute('src', /EmisionDeValores_Diciembre-2023/)
  await page.getByRole('button', { name: 'Cerrar ventana', exact: true }).click()
  await expect(page.getByRole('dialog')).toBeHidden()
  await page.getByRole('button', { name: 'Ayuda y limitaciones', exact: true }).click()
  await expect(page.getByRole('link', { name: 'GitHub de Oscar' })).toHaveAttribute(
    'href',
    'https://github.com/OscarV123?tab=overview',
  )
  await expect(page.getByRole('link', { name: 'LinkedIn de Oscar' })).toHaveAttribute(
    'href',
    /oscar-valderrama-bautista/,
  )
  await expect(page.getByRole('link', { name: 'YouTube FishyMIDI' })).toHaveAttribute(
    'href',
    'https://www.youtube.com/@FishyMIDI',
  )
  await expect(
    page.getByRole('dialog').getByRole('link', { name: /Otro proyecto/ }),
  ).toHaveAttribute('href', 'https://github.com/OscarV123/image-classification-resnet18')
})

test('temas claro, oscuro y sistema, persistencia e inicialización', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await start(page)
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.getByRole('radio', { name: 'Sistema', exact: true })).toBeChecked()
  await page.getByRole('radio', { name: 'Claro', exact: true }).check()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.getByRole('button', { name: 'Empezar a investigar' }).click()
  await page.getByRole('radio', { name: 'Oscuro', exact: true }).check()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.getByRole('radio', { name: 'Sistema', exact: true }).check()
  await page.emulateMedia({ colorScheme: 'light' })
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.emulateMedia({ colorScheme: 'dark' })
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
})

test('teclado, foco modal y movimiento reducido', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await start(page)
  await page.getByRole('button', { name: 'Explorar biblioteca' }).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Tab')
  expect(await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'))).toBe(true)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(page.getByRole('button', { name: 'Explorar biblioteca' })).toBeFocused()
  expect(
    await page
      .locator('.animate-enter')
      .first()
      .evaluate((element) => getComputedStyle(element).animationDuration),
  ).toBe('1e-05s')
  await page.route(`${api}/query`, (route) => route.fulfill({ json: result }))
  await page.getByLabel('Tu pregunta de investigación').fill('Pregunta con salto')
  await page.getByLabel('Tu pregunta de investigación').press('Shift+Enter')
  await expect(page.getByLabel('Tu pregunta de investigación')).toHaveValue('Pregunta con salto\n')
  await page.getByLabel('Tu pregunta de investigación').press('Enter')
  await expect(page.getByText('Respuesta de prueba técnica.', { exact: true })).toBeVisible()
})

test('reflow, controles y diálogos de 320 a 2560 px, sin errores de ejecución', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('requestfailed', (request) => errors.push(`Red: ${request.url()}`))
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(`HTTP ${response.status()}: ${response.url()}`)
  })
  await start(page)
  for (const width of [320, 375, 390, 430, 768, 1023, 1024, 1280, 1440, 1920, 2560]) {
    await page.setViewportSize({ width, height: 900 })
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      `Desbordamiento en ${width}px`,
    ).toBe(true)
    await expect(page.getByLabel('Tu pregunta de investigación')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Investigar', exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'Explorar biblioteca' }).click()
    const bounds = await page.getByRole('dialog').boundingBox()
    expect(bounds && bounds.x >= 0 && bounds.x + bounds.width <= width).toBe(true)
    await page.keyboard.press('Escape')
  }
  await page.setViewportSize({ width: 390, height: 700 })
  await page.getByRole('button', { name: 'Apariencia', exact: true }).click()
  await page.getByRole('dialog').getByRole('radio', { name: 'Oscuro', exact: true }).check()
  await page.keyboard.press('Escape')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  expect(errors).toEqual([])
})

test('capturas finales, estados de respuesta y evidencias de prueba', async ({ page }) => {
  await page.goto('./')
  await page.screenshot({
    path: '.audit/conversation-after-welcome.png',
    fullPage: false,
    animations: 'disabled',
  })
  await page.getByRole('button', { name: 'Empezar a investigar' }).click()
  await expect(page.getByRole('dialog')).toBeHidden()
  await page.getByRole('radio', { name: 'Claro', exact: true }).check()
  await page.screenshot({
    path: '.audit/conversation-after-initial-light.png',
    fullPage: true,
    animations: 'disabled',
  })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.screenshot({
    path: '.audit/conversation-after-initial-mobile-light.png',
    fullPage: true,
    animations: 'disabled',
  })
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.getByRole('radio', { name: 'Oscuro', exact: true }).check()
  await page.screenshot({
    path: '.audit/conversation-after-initial-dark.png',
    fullPage: true,
    animations: 'disabled',
  })
  await page.route(`${api}/query`, (route) => route.fulfill({ json: result }))
  await page
    .getByLabel('Tu pregunta de investigación')
    .fill('Prueba técnica de trazabilidad documental (sin datos financieros)')
  await page.getByRole('button', { name: 'Investigar', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Explorar evidencias' })).toBeVisible()
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await page.screenshot({
    path: '.audit/conversation-after-active-fixture.png',
    fullPage: true,
    animations: 'disabled',
  })
  await page.getByRole('button', { name: 'Explorar evidencias' }).click()
  await page.getByText('Leer fragmento recuperado').click()
  await page.screenshot({
    path: '.audit/conversation-after-evidence-fixture.png',
    fullPage: false,
    animations: 'disabled',
  })
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await page.setViewportSize({ width: 390, height: 844 })
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await page.screenshot({
    path: '.audit/conversation-after-active-mobile-fixture.png',
    fullPage: true,
    animations: 'disabled',
  })
  await page.getByRole('button', { name: 'Explorar evidencias' }).click()
  await page.getByRole('button', { name: 'Abrir documento original' }).click()
  await expect(page.frameLocator('iframe').locator('#viewer .page')).toHaveCount(4, {
    timeout: 20_000,
  })
  await page.screenshot({
    path: '.audit/conversation-after-pdf-mobile-fixture.png',
    fullPage: false,
    animations: 'disabled',
  })
})
