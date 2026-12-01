import { expect, signIn, test } from './fixtures'

test('sem login dá para explorar; marcar uma etapa leva para a entrada', async ({ page }) => {
  await page.goto('/c/animal')
  const wolf = page.getByRole('group', { name: 'Lobo Cinzento' })
  await wolf.getByRole('button', { name: /Estudar/ }).click()
  await expect(page).toHaveURL(/\/login\?redirect=/)
  await expect(page.getByRole('heading', { name: 'Registro de Entrada' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Entrar com Google' })).toBeVisible()
  await expect(page.getByText(/Projeto de fã/)).toBeVisible()
})

test('logado, marca as etapas de um animal até concluir', async ({ page, api }) => {
  await signIn(page)
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Faltam 180 marcos.' })).toBeVisible()

  await page.getByRole('link', { name: /^Animais:/ }).click()
  await expect(page).toHaveURL('/c/animal')

  const steps = page.getByRole('group', { name: 'Lobo Cinzento' })
  await steps.getByRole('button', { name: /Estudar/ }).click()
  await steps.getByRole('button', { name: /Esfolar/ }).click()
  await expect(steps.getByRole('button', { name: /Esfolar/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(page.getByText('1 de 1 concluídos')).toBeVisible()
  expect([...api.marked].sort()).toEqual([11, 12])

  await page.getByLabel('Situação').selectOption('missing')
  await expect(page.getByText('Nada encontrado com esses filtros.')).toBeVisible()
})
