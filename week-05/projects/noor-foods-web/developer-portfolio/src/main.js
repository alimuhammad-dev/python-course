import './tailwind.css'
import './shell.css'
import './content.css'
import { renderContent } from './content.js'

renderContent()
const root = document.documentElement
const theme = document.querySelector('#theme')
const scheme = matchMedia('(prefers-color-scheme: dark)')
function setTheme(name) {
  root.dataset.theme = name
  const label = 'Switch to ' + (name === 'dark' ? 'light' : 'dark') + ' theme'
  theme.setAttribute('aria-label', label)
  theme.title = label
}
setTheme(root.dataset.theme || (scheme.matches ? 'dark' : 'light'))
theme.addEventListener('click', () => {
  setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark')
  try { localStorage.setItem('portfolio-theme', root.dataset.theme) } catch { /* Storage is optional. */ }
})
scheme.addEventListener('change', (event) => {
  try { if (localStorage.getItem('portfolio-theme')) return } catch { /* Follow system settings. */ }
  setTheme(event.matches ? 'dark' : 'light')
})
const menu = document.querySelector('#menu')
const navigation = document.querySelector('#navigation')
const links = [...navigation.querySelectorAll('a')]
function toggleMenu(open) {
  navigation.classList.toggle('open', open)
  menu.setAttribute('aria-expanded', String(open))
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation')
}
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') === 'false'
  toggleMenu(open)
  if (open) links[0].focus()
})
navigation.addEventListener('click', (event) => {
  const link = event.target.closest('a')
  if (!link) return
  if (navigation.classList.contains('open')) {
    const target = document.querySelector(link.hash)
    target?.setAttribute('tabindex', '-1')
    target?.focus({ preventScroll:true })
  }
  toggleMenu(false)
})
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    toggleMenu(false)
    menu.focus()
  }
})
document.addEventListener('click', (event) => {
  if (!event.target.closest('.mast')) toggleMenu(false)
})
matchMedia('(min-width:881px)').addEventListener('change', () => toggleMenu(false))
const mast = document.querySelector('.mast')
const sections = links.map(link => document.querySelector(link.hash)).filter(Boolean)
let queued = false
function syncNavigation() {
  const threshold = mast.offsetHeight + Math.min(180, innerHeight * .24)
  let current = 'home'
  let closest = -Infinity
  for (const section of sections) {
    const top = section.getBoundingClientRect().top
    if (top <= threshold && top >= closest) { current = section.id; closest = top }
  }
  for (const link of links) {
    if (link.hash === '#' + current) link.setAttribute('aria-current','location')
    else link.removeAttribute('aria-current')
  }
  mast.classList.toggle('scrolled', scrollY > 8)
  queued = false
}
function requestSync() {
  if (!queued) { queued = true; requestAnimationFrame(syncNavigation) }
}
syncNavigation()
window.addEventListener('scroll', requestSync, { passive:true })
window.addEventListener('resize', requestSync)
document.querySelector('#year').textContent = String(new Date().getFullYear())
