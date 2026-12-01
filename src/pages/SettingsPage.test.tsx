import { screen, waitFor } from '@testing-library/react'

import { mockApi } from '@/test/api'
import { renderApp } from '@/test/app'

async function setup() {
  const app = renderApp('/settings')
  await screen.findByRole('heading', { name: 'Configurações' })
  return app
}

describe('SettingsPage', () => {
  it('salva capítulo e idioma (e a tela troca de idioma)', async () => {
    const put = mockApi('put', '/me/settings', { current_chapter: 'chapter-2', language: 'en' })
    const { user } = await setup()
    await user.selectOptions(screen.getByLabelText('Capítulo atual'), 'chapter-2')
    await user.click(screen.getByLabelText('English'))
    await user.click(screen.getByRole('button', { name: 'Salvar' }))
    expect(await screen.findByRole('status')).toHaveTextContent('Settings saved.')
    expect(put[0]?.body).toEqual({ current_chapter: 'chapter-2', language: 'en' })

    await user.selectOptions(screen.getByLabelText('Current chapter'), '')
    await user.click(screen.getByLabelText('Português'))
    expect(screen.getByLabelText('Current chapter')).toHaveValue('')
  })

  it('mostra erro ao salvar', async () => {
    mockApi('put', '/me/settings', { detail: 'Não salvou.' }, 500)
    const { user } = await setup()
    await user.click(screen.getByRole('button', { name: 'Salvar' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Não salvou.')
  })

  it('exporta os dados como arquivo JSON', async () => {
    mockApi('get', '/me/export', { progress: [] })
    const createObjectURL = vi.fn(() => 'blob:dados')
    const revokeObjectURL = vi.fn()
    Object.assign(URL, { createObjectURL, revokeObjectURL })
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined)
    const { user } = await setup()

    await user.click(screen.getByRole('button', { name: 'Exportar meus dados' }))
    await waitFor(() => {
      expect(click).toHaveBeenCalledOnce()
    })
    const anchor = click.mock.contexts[0] as HTMLAnchorElement
    expect(anchor.download).toBe('rdr2-companion-dados.json')
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:dados')
  })

  it('mostra erro ao exportar', async () => {
    mockApi('get', '/me/export', { detail: 'Exportação falhou.' }, 500)
    const { user } = await setup()
    await user.click(screen.getByRole('button', { name: 'Exportar meus dados' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Exportação falhou.')
  })

  it('pede confirmação antes de excluir', async () => {
    const del = mockApi('delete', '/me', null, 204)
    const { user } = await setup()

    await user.click(screen.getByRole('button', { name: 'Excluir meus dados' }))
    expect(screen.getByRole('alertdialog')).toHaveTextContent('Tem certeza?')
    await user.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(del).toHaveLength(0)

    await user.click(screen.getByRole('button', { name: 'Excluir meus dados' }))
    await user.click(screen.getByRole('button', { name: 'Sim, excluir tudo' }))
    expect(await screen.findByText('Seus dados foram excluídos.')).toBeInTheDocument()
    expect(del).toHaveLength(1)
  })

  it('mostra erro ao excluir', async () => {
    mockApi('delete', '/me', { detail: 'Não excluiu.' }, 500)
    const { user } = await setup()
    await user.click(screen.getByRole('button', { name: 'Excluir meus dados' }))
    await user.click(screen.getByRole('button', { name: 'Sim, excluir tudo' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Não excluiu.')
  })

  it('mostra erro ao carregar', async () => {
    const { user } = renderApp('/settings')
    // Depois do renderApp, para valer no lugar das configurações padrão do helper.
    mockApi('get', '/me/settings', { detail: 'Sem configurações.' }, 500)
    expect(await screen.findByRole('alert')).toHaveTextContent('Sem configurações.')
    mockApi('get', '/me/settings', { current_chapter: null, language: 'pt' })
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }))
    expect(await screen.findByRole('heading', { name: 'Configurações' })).toBeVisible()
  })
})
