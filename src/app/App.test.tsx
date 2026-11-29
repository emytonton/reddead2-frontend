import { render, screen } from '@testing-library/react'

import { App } from './App'

describe('App', () => {
  it('mostra o título e o aviso de projeto de fã', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: 'RDR2 Companion' })).toBeInTheDocument()
    expect(screen.getByText(/sem vínculo com a Rockstar/i)).toBeInTheDocument()
  })
})
