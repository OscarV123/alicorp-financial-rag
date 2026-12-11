import { test, expect, api, result, start } from './fixtures'
import { suggestions } from '../src/lib/catalog'

test('documentos: altura, opacidad e indicador animados al abrir y cerrar', async ({ page }) => {
  await page.goto('./')
  await expect(
    page.getByRole('button', { name: 'Ocho documentos indexados · 2022–2024' }),
  ).toBeVisible()
  const measureTransition = () =>
    page.evaluate(async () => {
      const toggle = document.querySelector<HTMLButtonElement>('.indexed-documents-toggle')!
      const panel = document.querySelector<HTMLElement>('.indexed-documents-content')!
      toggle.click()
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
      // Sample the real CSS transition timelines at deterministic rendered frames.
      const animations = [...panel.getAnimations(), ...toggle.querySelector('svg')!.getAnimations()]
      if (!animations.length) throw new Error('No se generaron transiciones de documentos')
      animations.forEach((animation) => animation.pause())
      await Promise.all(animations.map((animation) => animation.ready))
      const duration = Math.max(
        ...animations.map((animation) => Number(animation.effect!.getComputedTiming().duration)),
      )
      const frames = []
      for (const fraction of [0, 0.25, 0.5, 0.75, 1]) {
        animations.forEach((animation) => {
          animation.currentTime = duration * fraction
        })
        await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
        frames.push({
          height: panel.getBoundingClientRect().height,
          opacity: Number(getComputedStyle(panel).opacity),
          rotation: getComputedStyle(toggle.querySelector('svg')!).transform,
          dialogHeight: panel.closest('[role="dialog"]')!.getBoundingClientRect().height,
        })
      }
      animations.forEach((animation) => animation.finish())
      return frames
    })
  const opening = await measureTransition()
  const fullHeight = Math.max(...opening.map((frame) => frame.height))
  expect(fullHeight).toBeGreaterThan(200)
  expect(opening.some((frame) => frame.height > 0 && frame.height < fullHeight - 1)).toBe(true)
  expect(opening.some((frame) => frame.opacity > 0 && frame.opacity < 1)).toBe(true)
  expect(new Set(opening.map((frame) => frame.rotation)).size).toBeGreaterThan(2)
  const closing = await measureTransition()
  expect(closing.some((frame) => frame.height > 0 && frame.height < fullHeight - 1)).toBe(true)
  expect(closing.some((frame) => frame.opacity > 0 && frame.opacity < 1)).toBe(true)
  await expect(page.locator('.indexed-documents-content')).toHaveCSS('opacity', '0')
  await expect(page.locator('.indexed-documents-toggle')).toHaveAttribute('aria-expanded', 'false')
  await expect(page.getByRole('button', { name: 'Empezar a investigar' })).toBeInViewport()
})

test('sugerencias: salida, reemplazo, entrada y clics rápidos con altura estable', async ({
  page,
}) => {
  await start(page)
  const frames = await page.evaluate(async () => {
    const grid = document.querySelector<HTMLElement>('.suggestions-grid')!
    const refresh = document.querySelector<HTMLButtonElement>('.suggestions-heading button')!
    const samples: { phase: string; opacity: number; height: number; label: string }[] = []
    for (let i = 0; i < 6; i++) refresh.click()
    await new Promise<void>((resolve, reject) => {
      const timeout = setTimeout(
        () => reject(new Error('No terminó el reemplazo de sugerencias')),
        2000,
      )
      const record = () => {
        samples.push({
          phase: grid.dataset.phase!,
          opacity: Number(getComputedStyle(grid).opacity),
          height: grid.getBoundingClientRect().height,
          label: grid.querySelector('.suggestion-title')!.textContent!.trim(),
        })
        if (samples.length > 1 && grid.dataset.phase === 'idle') {
          clearTimeout(timeout)
          resolve()
        } else requestAnimationFrame(record)
      }
      record()
    })
    return samples
  })
  expect(frames.some((frame) => frame.phase === 'exit')).toBe(true)
  expect(frames.some((frame) => frame.phase === 'enter')).toBe(true)
  expect(frames.some((frame) => frame.opacity > 0 && frame.opacity < 1)).toBe(true)
  expect(
    frames
      .filter((frame) => frame.phase === 'exit')
      .every((frame) => frame.label === suggestions[0].label),
  ).toBe(true)
  expect(frames.at(-1)!.label).toBe(suggestions[2].label)
  expect(
    Math.max(...frames.map((frame) => frame.height)) -
      Math.min(...frames.map((frame) => frame.height)),
  ).toBeLessThan(1)
  await expect(page.getByRole('button', { name: 'Otras preguntas' })).toBeEnabled()
  await page.getByRole('button', { name: suggestions[2].label, exact: false }).click()
  await expect(page.getByLabel('Tu pregunta de investigación')).toHaveValue(suggestions[2].question)
})

test('movimiento reducido y foco de teclado en las divulgaciones', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./')
  const toggle = page.getByRole('button', { name: 'Ocho documentos indexados · 2022–2024' })
  await toggle.focus()
  await expect(toggle).toBeFocused()
  const focus = await toggle.evaluate((el) => ({
    visible: el.matches(':focus-visible'),
    shadow: getComputedStyle(el).boxShadow,
    radius: getComputedStyle(el).borderRadius,
  }))
  expect(focus.visible).toBe(true)
  expect(focus.shadow).not.toBe('none')
  expect(parseFloat(focus.radius)).toBeGreaterThan(0)
  await toggle.press('Enter')
  await expect(toggle).toHaveAttribute('aria-expanded', 'true')
  await expect(page.locator('.indexed-documents-content')).toHaveCSS('opacity', '1')
  expect(
    await page.locator('.indexed-documents-content').evaluate((el) =>
      getComputedStyle(el)
        .transitionDuration.split(',')
        .every((value) => parseFloat(value) <= 0.001),
    ),
  ).toBe(true)
  await toggle.press('Enter')
  await expect(page.locator('.indexed-documents-content')).toHaveCSS('opacity', '0')
  await page.getByRole('button', { name: 'Empezar a investigar' }).click()
  await page.getByRole('button', { name: 'Otras preguntas' }).click()
  await expect(page.locator('.suggestions-grid')).toHaveAttribute('data-phase', 'idle')
  await expect(page.locator('.suggestion-title').first()).toContainText(suggestions[2].label)
  await page.getByRole('button', { name: 'Otras preguntas' }).click()
  await expect(page.locator('.suggestion-title').first()).toContainText(suggestions[4].label)
})

test('aviso del compositor: misma línea base y centrado en escritorio y móvil', async ({
  page,
}) => {
  await start(page)
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 844 })
    const alignment = await page.locator('.composer-disclosure').evaluate((el) => {
      const link = el.querySelector('button')!
      const plain = document.createRange()
      plain.selectNode(el.firstChild!)
      const linked = document.createRange()
      linked.selectNodeContents(link)
      const whole = document.createRange()
      whole.selectNodeContents(el)
      const bounds = whole.getBoundingClientRect()
      const composer = document.querySelector('.composer')!.getBoundingClientRect()
      return {
        plainY: plain.getBoundingClientRect().y,
        linkY: linked.getBoundingClientRect().y,
        center: bounds.x + bounds.width / 2,
        composerCenter: composer.x + composer.width / 2,
        font: getComputedStyle(el).fontSize,
        linkFont: getComputedStyle(link).fontSize,
        line: getComputedStyle(el).lineHeight,
        linkLine: getComputedStyle(link).lineHeight,
      }
    })
    expect(Math.abs(alignment.plainY - alignment.linkY)).toBeLessThan(1)
    expect(Math.abs(alignment.center - alignment.composerCenter)).toBeLessThan(1)
    expect(alignment.font).toBe(alignment.linkFont)
    expect(alignment.line).toBe(alignment.linkLine)
  }
  await page.getByRole('button', { name: 'Verifica las fuentes y las citas.' }).click()
  await expect(page.getByRole('dialog', { name: 'Acerca de la aplicación' })).toBeVisible()
})

test('búsqueda sin solapamiento, foco redondeado y scrollbars compartidos en ambos temas', async ({
  page,
}) => {
  await start(page)
  for (const [width, appearance] of [
    [1440, 'Claro'],
    [390, 'Oscuro'],
  ] as const) {
    await page.setViewportSize({ width, height: 844 })
    if (width < 1024) await page.getByRole('button', { name: 'Apariencia', exact: true }).click()
    await page.getByRole('radio', { name: appearance, exact: true }).check()
    if (width < 1024) {
      await page.keyboard.press('Escape')
      await expect(page.getByRole('dialog')).toBeHidden()
    }
    await page.getByRole('button', { name: 'Explorar biblioteca' }).click()
    const search = page.getByLabel('Buscar documentos')
    await search.fill('')
    await expect(search).toHaveAttribute('placeholder', 'Buscar por nombre o período')
    await search.click()
    // Compare the same idle scrollbar state, independently of the pointer's last position.
    await page.mouse.move(10, 10)
    const layout = await search.evaluate((el) => {
      const icon = document.querySelector('.library-search-icon')!.getBoundingClientRect()
      const input = el.getBoundingClientRect()
      const style = getComputedStyle(el)
      const scrollbar = (element: Element) => {
        const css = getComputedStyle(element)
        const thumb = getComputedStyle(element, '::-webkit-scrollbar-thumb')
        return {
          width: css.scrollbarWidth,
          color: css.scrollbarColor,
          thumb: thumb.backgroundColor,
          radius: thumb.borderRadius,
        }
      }
      return {
        textX: input.x + parseFloat(style.paddingLeft),
        iconRight: icon.right,
        centerY: input.y + input.height / 2,
        iconY: icon.y + icon.height / 2,
        outline: style.outlineStyle,
        radius: style.borderRadius,
        conversation: scrollbar(document.querySelector('.conversation-scroll')!),
        library: scrollbar(document.querySelector('.library-dialog .dialog-scroll')!),
      }
    })
    expect(layout.textX - layout.iconRight).toBeGreaterThanOrEqual(8)
    expect(Math.abs(layout.centerY - layout.iconY)).toBeLessThan(1)
    expect(layout.outline).toBe('none')
    expect(parseFloat(layout.radius)).toBeGreaterThan(0)
    expect(layout.library).toEqual(layout.conversation)
    await page.screenshot({
      path: `.audit/polish-library-${appearance === 'Claro' ? 'light' : 'dark'}.png`,
      animations: 'disabled',
    })
    await search.fill('emisión')
    await expect(page.getByRole('dialog').getByRole('listitem')).toHaveCount(1)
    await expect(search).toHaveValue('emisión')
    await page.getByLabel('Año del catálogo').focus()
    await page.keyboard.press('Shift+Tab')
    await expect(search).toBeFocused()
    expect(
      await search.evaluate(
        (el) => el.matches(':focus-visible') && getComputedStyle(el).boxShadow !== 'none',
      ),
    ).toBe(true)
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toBeHidden()
  }
})

for (const outcome of ['success', 'error'] as const) {
  test(`envío aceptado y borrador nuevo conservado al terminar con ${outcome}`, async ({
    page,
  }) => {
    let release: () => void = () => {}
    const pending = new Promise<void>((resolve) => {
      release = resolve
    })
    const requests: unknown[] = []
    await page.route(`${api}/query`, async (route) => {
      requests.push(route.request().postDataJSON())
      await pending
      await route.fulfill(
        outcome === 'success'
          ? { json: result }
          : { status: 500, json: { detail: 'Technical test error' } },
      )
    })
    await start(page)
    const input = page.getByLabel('Tu pregunta de investigación')
    await input.fill('  \n  ')
    await input.press('Enter')
    await expect(input).toHaveValue('  \n  ')
    await page.getByRole('button', { name: 'Filtros', exact: true }).click()
    await page.getByLabel('Año documental').selectOption('2024')
    await page.getByLabel('Tipo de documento').selectOption('Reporte de resultados')
    await page.getByRole('radio', { name: 'Explicativo', exact: true }).check()
    await page.getByLabel('Cantidad de evidencias', { exact: true }).fill('7')
    await page.getByRole('button', { name: 'Listo', exact: true }).click()
    await input.fill('')
    const initialHeight = (await input.boundingBox())!.height
    const question = 'Consulta técnica independiente sin datos financieros. '.repeat(6).trim()
    await input.fill(question)
    await page.getByRole('button', { name: 'Investigar', exact: true }).click()
    await expect(page.getByText('Consultando los documentos', { exact: true })).toBeVisible()
    await expect(input).toHaveValue('')
    await expect(page.locator('#query-count')).toHaveText('0/500')
    expect((await input.boundingBox())!.height).toBe(initialHeight)
    await expect(page.getByRole('heading', { name: question, exact: true })).toBeVisible()
    await expect(input).toBeEnabled()
    await input.fill('Un borrador nuevo que no debe perderse')
    await input.press('Enter')
    await expect(input).toHaveValue('Un borrador nuevo que no debe perderse')
    expect(requests).toEqual([
      {
        question,
        top_k: 7,
        explicit_where: { year: '2024', document_type: 'Reporte de resultados' },
        mode: 'explanatory',
      },
    ])
    release()
    if (outcome === 'success')
      await expect(page.getByText('Respuesta de prueba técnica.', { exact: true })).toBeVisible()
    else await expect(page.getByRole('alert')).toBeVisible()
    await expect(input).toHaveValue('Un borrador nuevo que no debe perderse')
    expect(requests).toHaveLength(1)
    await expect(page.locator('.composer-settings')).toContainText('Explicativo')
    await expect(page.locator('.composer-settings')).toContainText('7 evidencias')
    if (outcome === 'error') {
      await page.getByRole('button', { name: 'Recuperar pregunta' }).click()
      await expect(input).toHaveValue(question)
    }
  })
}
