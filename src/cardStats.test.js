import { describe, expect, it } from 'vitest'

import { getCardStats } from './cardStats'

describe('getCardStats', () => {
  it('calculates levels and happiness from card data', () => {
    expect(getCardStats({
      hp: '110',
      attacks: [{ damage: '20+' }, { damage: '40×' }],
      weaknesses: [{ type: 'Water' }]
    })).toEqual({
      hp: 100,
      strength: 100,
      weakness: 100,
      damage: 60,
      happiness: 5
    })
  })

  it('caps strength and weakness and handles missing or non-numeric values', () => {
    expect(getCardStats({
      hp: 'None',
      attacks: [{ damage: '' }, { damage: '30*' }, { damage: '10' }],
      weaknesses: [{}, {}]
    })).toEqual({
      hp: 0,
      strength: 100,
      weakness: 100,
      damage: 40,
      happiness: 2
    })
  })

  it('returns zero levels when card stats are absent', () => {
    expect(getCardStats({})).toEqual({
      hp: 0,
      strength: 0,
      weakness: 0,
      damage: 0,
      happiness: 2
    })
  })
})
