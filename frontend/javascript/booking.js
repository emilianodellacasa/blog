const dayFormat = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" })
const timeFormat = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" })
const fullFormat = new Intl.DateTimeFormat("en-GB", {
  weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZoneName: "short"
})
const localDay = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit" })

const escapeHtml = (text) => {
  const element = document.createElement("span")
  element.textContent = text
  return element.innerHTML
}

const showStatus = (element, html, tone = "info") => {
  element.innerHTML = html
  element.dataset.tone = tone
  element.hidden = false
}

const button = (label, value, className) => {
  const element = document.createElement("button")
  element.type = "button"
  element.className = className
  element.textContent = label
  element.value = value
  element.setAttribute("aria-pressed", "false")
  return element
}

const press = (container, chosen) => {
  container.querySelectorAll("button").forEach((element) => {
    element.setAttribute("aria-pressed", String(element === chosen))
  })
}

const errorText = (errors) =>
  Object.values(errors || {}).flat().join(" ") || "Something went wrong. Try again in a minute."

const TURNSTILE_SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"

const loadTurnstile = () =>
  new Promise((resolve, reject) => {
    if (window.turnstile) return resolve(window.turnstile)
    const script = document.createElement("script")
    script.src = TURNSTILE_SCRIPT
    script.async = true
    script.onload = () => resolve(window.turnstile)
    script.onerror = reject
    document.head.append(script)
  })

const setUpBookingForm = async (root, api) => {
  const form = root.querySelector("[data-booking-form]")
  const status = root.querySelector("[data-booking-status]")
  if (!form) return

  const days = form.querySelector("[data-booking-days]")
  const times = form.querySelector("[data-booking-times]")
  const summary = form.querySelector("[data-booking-summary]")
  const submit = form.querySelector("[data-booking-submit]")
  form.querySelector("[data-booking-zone]").textContent = Intl.DateTimeFormat().resolvedOptions().timeZone

  const captcha = form.querySelector("[data-booking-captcha]")
  let chosenSlot = null
  let captchaToken = null
  let captchaWidget = null

  const refreshSubmit = () => {
    submit.disabled = !(chosenSlot && captchaToken)
  }

  const resetCaptcha = () => {
    captchaToken = null
    if (captchaWidget !== null) window.turnstile.reset(captchaWidget)
    refreshSubmit()
  }

  let slots
  try {
    const response = await fetch(`${api}/slots`)
    if (!response.ok) throw new Error(response.statusText)
    slots = (await response.json()).slots.map((iso) => ({ iso, date: new Date(iso) }))
  } catch {
    showStatus(status, "The calendar can't be loaded right now. Try again later.", "error")
    return
  }

  if (slots.length === 0) {
    showStatus(status, "There are no free slots in the next four weeks. Check back soon.")
    return
  }

  const byDay = new Map()
  slots.forEach((slot) => {
    const key = localDay.format(slot.date)
    if (!byDay.has(key)) byDay.set(key, [])
    byDay.get(key).push(slot)
  })

  const chooseSlot = (slot, element) => {
    chosenSlot = slot
    press(times, element)
    summary.textContent = `You're requesting ${fullFormat.format(slot.date)}.`
    refreshSubmit()
  }

  const chooseDay = (key, element) => {
    press(days, element)
    times.replaceChildren(...byDay.get(key).map((slot) => {
      const option = button(timeFormat.format(slot.date), slot.iso, "booking__time")
      option.addEventListener("click", () => chooseSlot(slot, option))
      return option
    }))
    chosenSlot = null
    refreshSubmit()
    summary.textContent = "Now choose a time."
  }

  days.replaceChildren(...[...byDay.keys()].map((key) => {
    const option = button(dayFormat.format(byDay.get(key)[0].date), key, "booking__day")
    option.addEventListener("click", () => chooseDay(key, option))
    return option
  }))
  form.hidden = false

  try {
    const turnstile = await loadTurnstile()
    captchaWidget = turnstile.render(captcha, {
      sitekey: captcha.dataset.sitekey,
      action: "booking",
      callback: (token) => { captchaToken = token; refreshSubmit() },
      "expired-callback": resetCaptcha,
      "error-callback": () => { captchaToken = null; refreshSubmit() }
    })
  } catch {
    showStatus(status, "The anti-spam check can't load. Disable content blockers for this page or try again later.", "error")
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault()
    if (!chosenSlot || !captchaToken) return

    const body = new URLSearchParams(new FormData(form))
    body.set("start_at", chosenSlot.iso)
    body.set("cf-turnstile-response", captchaToken)
    submit.disabled = true
    submit.textContent = "Sending…"

    try {
      const response = await fetch(`${api}/requests`, { method: "POST", body })
      if (response.status === 202) {
        form.hidden = true
        showStatus(status, `<strong>Check your inbox.</strong> I've sent a link to ${escapeHtml(body.get("email"))} to confirm the call on ${fullFormat.format(chosenSlot.date)}. It works for 30 minutes; until then the slot is held for you.`, "success")
        return
      }
      const payload = await response.json().catch(() => ({}))
      showStatus(status, escapeHtml(errorText(payload.errors || { error: [payload.error] })), "error")
    } catch {
      showStatus(status, "The request didn't go through. Check your connection and try again.", "error")
    }
    submit.textContent = "Request the call"
    resetCaptcha()
  })
}

const setUpBookingAction = (root, api) => {
  const action = root.querySelector("[data-booking-action]")
  const status = root.querySelector("[data-booking-status]")
  if (!action) return

  const token = new URLSearchParams(window.location.search).get("token")
  const run = action.querySelector("[data-booking-run]")
  if (!token) {
    action.hidden = true
    showStatus(status, "This page needs the link from your email. <a href='/book/'>Book a call</a> instead.", "error")
    return
  }

  run.addEventListener("click", async () => {
    run.disabled = true
    try {
      const response = await fetch(`${api}/${action.dataset.bookingAction}`, {
        method: "POST",
        body: new URLSearchParams({ token })
      })
      const payload = await response.json().catch(() => ({}))
      if (response.ok) {
        action.hidden = true
        showStatus(status, action.dataset.bookingDone.replace("{time}", fullFormat.format(new Date(payload.start_at))), "success")
        return
      }
      const retry = response.status === 409 || response.status === 410 ? " <a href='/book/'>Choose a new time</a>." : ""
      showStatus(status, `${escapeHtml(payload.error || "Something went wrong.")}${retry}`, "error")
    } catch {
      showStatus(status, "The request didn't go through. Check your connection and try again.", "error")
    }
    run.disabled = false
  })
}

export const setUpBooking = () => {
  const root = document.querySelector("[data-booking-api]")
  if (!root) return

  const api = root.dataset.bookingApi
  setUpBookingForm(root, api)
  setUpBookingAction(root, api)
}
