import "$styles/index.css"
import "$styles/syntax-highlighting.css"

import components from "$components/**/*.{js,jsx,js.rb,css}"
import { setUpBooking } from "./booking.js"

const setUpPhrasebook = () => {
  const index = document.querySelector("[data-phrasebook-index]")
  if (!index) return

  const tabs = [...index.querySelectorAll("[data-phrasebook-tab]")]
  const entries = [...document.querySelectorAll("[data-entry]")]
  if (entries.length < 2) return

  const show = (chosen) => {
    entries.forEach((entry, position) => { entry.hidden = position !== chosen })
    tabs.forEach((tab, position) => tab.setAttribute("aria-pressed", String(position === chosen)))
  }

  index.hidden = false
  tabs.forEach((tab, position) => tab.addEventListener("click", () => show(position)))
}

document.addEventListener("DOMContentLoaded", () => {
  setUpPhrasebook()
  setUpBooking()
})
