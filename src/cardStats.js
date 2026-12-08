function parseNumber(value) {
  const match = String(value ?? '').match(/\d+(?:\.\d+)?/)
  return match ? Number(match[0]) : 0
}

export function getCardStats(card) {
  const hp = Math.min(parseNumber(card.hp), 100)
  const attacks = Array.isArray(card.attacks) ? card.attacks : []
  const weaknesses = Array.isArray(card.weaknesses) ? card.weaknesses : []
  const damage = attacks.reduce((total, attack) => total + parseNumber(attack.damage), 0)
  const strength = Math.min(attacks.length * 50, 100)
  const weakness = Math.min(weaknesses.length * 100, 100)
  const happiness = Math.round(((hp / 10) + (damage / 10) + 10 - weaknesses.length) / 5)

  return { hp, strength, weakness, damage, happiness }
}
