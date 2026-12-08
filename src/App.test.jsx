import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'

import App from './App'

const cards = [
  {
    id: 'cubone-1',
    name: 'Cubone',
    type: 'Fighting',
    hp: '60',
    attacks: [{ damage: '10' }],
    weaknesses: [{ type: 'Water' }]
  },
  {
    id: 'psyduck-1',
    name: 'Psyduck',
    type: 'Water',
    hp: '50',
    attacks: [],
    weaknesses: []
  }
]

describe('Pokédex collection', () => {
  let fetchCards

  beforeEach(() => {
    fetchCards = vi.fn(async request => {
      const url = new URL(request, 'http://localhost')
      const name = (url.searchParams.get('name') || '').toLowerCase()
      const type = url.searchParams.get('type') || ''
      return {
        ok: true,
        json: async () => ({
          cards: cards.filter(card => (
            card.name.toLowerCase().includes(name)
            && (!type || card.type === type)
          ))
        })
      }
    })
    vi.stubGlobal('fetch', fetchCards)
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('searches, adds, removes, and closes the search modal from the backdrop', async () => {
    const { container } = render(<App />)

    expect(screen.getByRole('heading', { name: 'My Pokedex' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Add Pokémon' }))

    await screen.findByRole('dialog', { name: 'Find Pokémon' })
    await screen.findByRole('button', { name: 'Add Cubone to your Pokédex' })

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search Pokémon by name' }), {
      target: { value: 'cubo' }
    })
    fireEvent.change(screen.getByRole('combobox', { name: 'Filter by type' }), {
      target: { value: 'Fighting' }
    })

    await screen.findByRole('button', { name: 'Add Cubone to your Pokédex' })
    await waitFor(() => {
      const lastRequest = new URL(fetchCards.mock.calls.at(-1)[0], 'http://localhost')
      expect(lastRequest.searchParams.get('name')).toBe('cubo')
      expect(lastRequest.searchParams.get('type')).toBe('Fighting')
    })
    expect(screen.queryByRole('button', { name: 'Add Psyduck to your Pokédex' })).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Add Cubone to your Pokédex' }))
    expect(screen.getByRole('button', { name: 'Remove Cubone from your Pokédex' }).textContent).toBe('×')
    expect(screen.queryByRole('button', { name: 'Add Cubone to your Pokédex' })).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Remove Cubone from your Pokédex' }))
    await screen.findByRole('button', { name: 'Add Cubone to your Pokédex' })

    fireEvent.click(container.querySelector('.backdrop'))
    expect(screen.queryByRole('dialog', { name: 'Find Pokémon' })).toBeNull()
  })
})
