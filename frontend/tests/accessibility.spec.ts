import { test, expect, start } from './fixtures'

test('contraste de tokens de lectura y controles en ambos temas', async ({ page }) => {
  await start(page)
  for (const theme of ['Claro', 'Oscuro']) {
    await page.getByRole('radio', { name: theme, exact: true }).check()
    const colors = await page.evaluate(() => {
      const style = getComputedStyle(document.documentElement)
      return Object.fromEntries(
        [
          'foreground',
          'muted-foreground',
          'background',
          'surface',
          'accent',
          'primary',
          'primary-foreground',
          'control-border',
        ].map((name) => [name, style.getPropertyValue(`--${name}`).trim()]),
      )
    })
    const luminance = (hex: string) => {
      const raw = hex.replace('#', '')
      const expanded =
        raw.length === 3
          ? raw
              .split('')
              .map((channel) => channel + channel)
              .join('')
          : raw
      const rgb = expanded.match(/../g)!.map((channel) => parseInt(channel, 16) / 255)
      const linear = rgb.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
      return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2]
    }
    const contrast = (a: string, b: string) =>
      (Math.max(luminance(a), luminance(b)) + 0.05) / (Math.min(luminance(a), luminance(b)) + 0.05)
    for (const text of ['foreground', 'muted-foreground', 'primary']) {
      for (const surface of ['background', 'surface', 'accent']) {
        expect(
          contrast(colors[text], colors[surface]),
          `${theme}: ${text} / ${surface}`,
        ).toBeGreaterThanOrEqual(4.5)
      }
    }
    expect(contrast(colors.primary, colors['primary-foreground'])).toBeGreaterThanOrEqual(4.5)
    expect(contrast(colors['control-border'], colors.surface)).toBeGreaterThanOrEqual(3)
  }
})

test('ampliación de texto, ventana baja, reflujo y filtros en móvil', async ({ page }) => {
  await start(page)
  await page.setViewportSize({ width: 768, height: 600 })
  await page.addStyleTag({ content: 'html { font-size: 200%; }' })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.getByRole('button', { name: 'Filtros', exact: true }).click()
  await expect(page.getByLabel('Año documental')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.getByRole('button', { name: 'Listo', exact: true }).click()
  await expect(page.getByRole('dialog')).toBeHidden()
  await page.setViewportSize({ width: 320, height: 568 })
  await page.addStyleTag({ content: 'html { font-size: 100%; }' })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.getByRole('button', { name: 'Ayuda y limitaciones', exact: true }).last().click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('button', { name: 'Entendido', exact: true })).toBeVisible()
  const bounds = await dialog.boundingBox()
  expect(bounds && bounds.y >= 0 && bounds.y + bounds.height <= 568).toBe(true)
  await dialog.getByRole('button', { name: 'Entendido', exact: true }).click()
  await expect(dialog).toBeHidden()
})

test('entrada táctil conserva Enter como salto de línea', async ({ browser, baseURL }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  })
  const page = await context.newPage()
  await page.route('https://**/*', (route) => route.abort('blockedbyclient'))
  await page.goto(baseURL!)
  await page.getByRole('button', { name: 'Empezar a investigar' }).click()
  await page.getByLabel('Tu pregunta de investigación').fill('Pregunta táctil')
  await page.getByLabel('Tu pregunta de investigación').press('Enter')
  await expect(page.getByLabel('Tu pregunta de investigación')).toHaveValue('Pregunta táctil\n')
  await expect(page.getByRole('button', { name: 'Investigar', exact: true })).toBeEnabled()
  await context.close()
})
