import { useEffect, useState } from 'react'

import searchIcon from './search.png'
import happinessIcon from './cute.png'

import './App.css'
import { getCardStats } from './cardStats'

const API_URL = '/api/cards'
const COLORS = {
  Psychic: '#f8a5c2',
  Fighting: '#f0932b',
  Fairy: '#c44569',
  Normal: '#f6e58d',
  Grass: '#badc58',
  Metal: '#95afc0',
  Water: '#3dc1d3',
  Lightning: '#f9ca24',
  Darkness: '#574b90',
  Colorless: '#fff',
  Fire: '#eb4d4b'
}

const POKEMON_TYPES = Object.keys(COLORS)

function StatBar({ label, value }) {
  const statName = { HP: 'hp', STR: 'str', WEAK: 'weak' }[label]

  return (
    <>
      <div className={`stat-label ${statName}`}><b>{label}</b></div>
      <div className={`stat-bar ${statName}-bar`}>
        <div
          className="stat-track"
          role="progressbar"
          aria-label={`${label} level`}
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow={value}
        >
          <span style={{ width: `${value}%` }} />
        </div>
      </div>
    </>
  )
}

function PokemonCard({ card, actionLabel, actionName, onAction }) {
  const stats = getCardStats(card)

  return (
    <article className="card-item">
      <div className="grid-container">
        {card.imageUrl ? (
          <img className="image" src={card.imageUrl} alt={`${card.name} card`} loading="lazy" />
        ) : (
          <div className="image image-placeholder" aria-hidden="true">?</div>
        )}
        <h3 className="name">{card.name}</h3>
        <div className="add-button">
          <button
            className={`card-action ${actionName}`}
            type="button"
            aria-label={`${actionLabel} ${card.name} ${actionName === 'remove' ? 'from' : 'to'} your Pokédex`}
            onClick={() => onAction(card)}
          >
            {actionName === 'remove' ? '×' : actionLabel}
          </button>
        </div>
        <StatBar label="HP" value={stats.hp} />
        <StatBar label="STR" value={stats.strength} />
        <StatBar label="WEAK" value={stats.weakness} />
        <div className="happiness-level" role="img" aria-label={`Happiness level ${stats.happiness}`}>
          {Array.from({ length: stats.happiness }, (_, index) => (
            <img key={index} src={happinessIcon} alt="" width="40" height="40" />
          ))}
        </div>
      </div>
    </article>
  )
}

function App() {
  const [selectedCards, setSelectedCards] = useState([])
  const [searchResults, setSearchResults] = useState([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [nameQuery, setNameQuery] = useState('')
  const [typeQuery, setTypeQuery] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isModalOpen) return undefined

    const controller = new AbortController()
    const search = new URLSearchParams({ limit: '100' })
    if (nameQuery.trim()) search.set('name', nameQuery.trim())
    if (typeQuery) search.set('type', typeQuery)

    setIsLoading(true)
    setSearchResults([])
    setError('')
    fetch(`${API_URL}?${search.toString()}`, { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error(`Request failed (${response.status})`)
        return response.json()
      })
      .then(data => {
        if (!Array.isArray(data.cards)) throw new Error('The cards API returned an invalid response.')
        setSearchResults(data.cards)
      })
      .catch(requestError => {
        if (requestError.name === 'AbortError') return
        setError(`Unable to load Pokémon cards: ${requestError.message}. Make sure the API is running with npm run api.`)
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })

    return () => controller.abort()
  }, [isModalOpen, nameQuery, typeQuery])

  useEffect(() => {
    if (!isModalOpen) return undefined

    const closeOnEscape = event => {
      if (event.key === 'Escape') setIsModalOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [isModalOpen])

  const addCard = card => {
    setSelectedCards(currentCards => (
      currentCards.some(selected => selected.id === card.id)
        ? currentCards
        : [...currentCards, card]
    ))
  }

  const removeCard = card => {
    setSelectedCards(currentCards => currentCards.filter(selected => selected.id !== card.id))
  }

  const selectedIds = new Set(selectedCards.map(card => card.id))
  const unselectedResults = searchResults.filter(card => !selectedIds.has(card.id))

  return (
    <main className="App">
      <header className="app-header">
        <h1>My Pokedex</h1>
      </header>

      <section className="collection-section" aria-label="My Pokémon">
        {selectedCards.length > 0 && (
          <div className="pokemon-grid">
            {selectedCards.map(card => (
              <PokemonCard
                key={card.id}
                card={card}
                actionLabel="Remove"
                actionName="remove"
                onAction={removeCard}
              />
            ))}
          </div>
        )}
      </section>

      <footer className="button-section">
        <button
          className="open-modal-button"
          type="button"
          aria-label="Add Pokémon"
          onClick={() => setIsModalOpen(true)}
        >
          <span aria-hidden="true">+</span>
        </button>
      </footer>

      {isModalOpen && (
        <div
          className="backdrop"
          onClick={event => {
            if (event.target === event.currentTarget) setIsModalOpen(false)
          }}
        >
          <section className="modal" role="dialog" aria-modal="true" aria-label="Find Pokémon">
            <div className="search-controls">
              <label className="type-search">
                <span className="visually-hidden">Filter by type</span>
                <select
                  aria-label="Filter by type"
                  value={typeQuery}
                  onChange={event => setTypeQuery(event.target.value)}
                >
                  <option value="">All types</option>
                  {POKEMON_TYPES.map(type => <option key={type} value={type}>{type}</option>)}
                </select>
              </label>
              <label className="name-search">
                <span className="visually-hidden">Search Pokémon by name</span>
                <input
                  type="search"
                  aria-label="Search Pokémon by name"
                  placeholder="Find pokemon"
                  value={nameQuery}
                  onChange={event => setNameQuery(event.target.value)}
                />
                <img src={searchIcon} alt="" width="30" height="30" />
              </label>
            </div>

            <div className="item-section" aria-live="polite">
              {error && <p className="error-message" role="alert">{error}</p>}
              {isLoading && <p className="status-message">Searching Pokémon...</p>}
              {!isLoading && !error && unselectedResults.length === 0 && (
                <p className="status-message">No unselected Pokémon match your search.</p>
              )}
              <div className="pokemon-grid search-results">
                {unselectedResults.map(card => (
                  <PokemonCard
                    key={card.id}
                    card={card}
                    actionLabel="Add"
                    actionName="add"
                    onAction={addCard}
                  />
                ))}
              </div>
            </div>
          </section>
        </div>
      )}
    </main>
  )
}

export default App
