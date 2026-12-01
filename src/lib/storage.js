const STARS_KEY = 'xmas.stars.v1'

export function loadStars() {
  try {
    const raw = Number(window.localStorage.getItem(STARS_KEY))
    return Number.isFinite(raw) && raw > 0 ? raw : 0
  } catch {
    return 0
  }
}

export function addStars(amount) {
  const total = loadStars() + Math.max(0, Math.round(amount))
  try {
    window.localStorage.setItem(STARS_KEY, String(total))
  } catch {
    /* storage unavailable */
  }
  return total
}
