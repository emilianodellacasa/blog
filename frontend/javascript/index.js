import "$styles/index.css"
import "$styles/syntax-highlighting.css"

import components from "$components/**/*.{js,jsx,js.rb,css}"

const setUpPhrasebook = () => {
  const book = document.querySelector("[data-phrasebook]")
  const next = document.querySelector("[data-phrasebook-next]")
  if (!book || !next) return

  const entries = [...book.querySelectorAll("[data-entry]")]
  if (entries.length < 2) return

  let current = 0
  next.hidden = false
  next.addEventListener("click", () => {
    entries[current].hidden = true
    current = (current + 1) % entries.length
    entries[current].hidden = false
  })
}

document.addEventListener("DOMContentLoaded", setUpPhrasebook)
