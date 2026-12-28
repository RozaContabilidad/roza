const select = selector => document.querySelector(selector)
const all = selector => document.querySelectorAll(selector)
const nav = select('nav')
const menu = select('.menu')
const compact = matchMedia('(max-width:940px)')

function setMenu(open) {
  nav.classList.toggle('open', open)
  menu.setAttribute('aria-expanded', String(open))
  menu.querySelector('use').setAttribute('href', open ? '#close' : '#menu')
}
setMenu(false)
compact.addEventListener('change', () => setMenu(false))
menu.onclick = () => setMenu(!nav.classList.contains('open'))
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false)
})
nav.addEventListener('focusout', event => {
  if (event.relatedTarget && !nav.contains(event.relatedTarget)) setMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false)
    menu.focus()
  }
})

function choose(button) {
  for (const control of button.parentElement.querySelectorAll('button')) {
    const active = control === button
    const id = control.getAttribute('aria-controls')
    control.setAttribute('aria-pressed', String(active))
    document.getElementById(id).hidden = !active
    const example = select('[data-for="' + id + '"]')
    if (example) example.hidden = !active
  }
}
for (const button of all('.tabs button, .filters button, #tecnologia button')) {
  button.onclick = () => choose(button)
}
function followLink() {
  const id = location.hash.slice(1)
  const feature = Array.from(all('.tabs button')).find(button => button.getAttribute('aria-controls') === id)
  if (feature) {
    choose(feature)
    select('.split').scrollIntoView()
  }
  if (['futuro', 'comparativa', 'acceso'].includes(id)) document.getElementById(id).open = true
  if (id === 'tecnologia') {
    select('#comparativa').open = true
    choose(select('[aria-controls="tecnica"]'))
    select('#comparativa').scrollIntoView()
  }
}
window.addEventListener('hashchange', followLink)
followLink()

const entry = select('[aria-controls="destino-filas"]')
entry.onclick = () => {
  const rows = select('#destino-filas')
  rows.hidden = !rows.hidden
  entry.setAttribute('aria-expanded', String(!rows.hidden))
  entry.textContent = rows.hidden ? 'Generar asiento de destino' : 'Quitar destino'
  for (const total of all('tfoot td')) total.textContent = rows.hidden ? '22,474.06' : '41,519.87'
}

const slides = [
  ['inicio', 'Inicio', 'Elige una empresa y un período. El panel reúne los comprobantes del mes, los terceros y las cuentas disponibles.'],
  ['documentos', 'Documentos tributarios', 'Filtra las compras que aún no tienen asiento y revisa los documentos de sustento antes de contabilizar.'],
  ['lote', 'Asientos por lote', 'Comprueba qué documentos tienen una plantilla asignada. Revisa las partidas y el total antes de confirmar el lote.'],
  ['comprobantes', 'Comprobantes', 'Después de contabilizar un lote, busca una factura por RUC, cuenta o glosa y despliega el asiento para revisar las partidas.'],
  ['cartera', 'Cuentas por cobrar y pagar', 'Elige una fecha de corte y revisa el vencimiento, los pagos y el saldo de cada documento.'],
  ['reportes', 'Reportes', 'Revisa el Debe y el Haber de cada operación en el Libro Diario. Exporta el informe a Excel o PDF desde la misma pantalla.'],
  ['graficos', 'Gráficos', 'Observa qué días concentraron los mayores importes y cómo se distribuyen los comprobantes del mes entre los subdiarios.'],
  ['respaldos', 'Respaldos y restauración', 'Programa las copias del servidor o elige empresas concretas. Comprueba la última ejecución y verifica el archivo antes de restaurar.'],
  ['exportar', 'Exportar el Libro Diario', 'Comprueba las columnas y los totales antes de exportar. En «Personalizar PDF y Excel» puedes cambiar los colores y ajustar las filas.'],
  ['tema', 'Apariencia', 'Configura los colores de tu puesto, el estilo de las barras y la navegación. El modo Sistema se adapta a la configuración de Windows.']
]


const gallery = select('.screen')
const tour = select('#tour')
const viewport = select('.viewport')
const mode = select('#mode')
const zoom = select('#zoom')
let index = 0
let dark = document.documentElement.dataset.theme === 'oscuro'
function source(key, night = false) {
  return 'public/capturas/manual-' + key + (night ? '-oscuro' : '') + '.webp'
}

function bindScreens(container, attribute) {
  const controls = all('[data-' + attribute + ']')
  const image = container.querySelector('img')
  for (const button of controls) {
    button.onclick = () => {
      for (const other of controls) other.setAttribute('aria-pressed', String(other === button))
      const [key, title] = slides.find(item => item[0] === button.dataset[attribute])
      container.dataset.slide = key
      image.src = source(key, isNight())
      image.alt = title + ' en Roza - Contabilidad'
      container.setAttribute('aria-label', 'Ampliar ' + title)
      reveal(image)
    }
  }
}
const preview = select('.app-window')
bindScreens(preview, 'preview')
bindScreens(gallery, 'image')

function setZoom(enlarged) {
  viewport.classList.toggle('enlarged', enlarged)
  viewport.scrollTo(0, 0)
  zoom.setAttribute('aria-pressed', String(enlarged))
  zoom.setAttribute('aria-label', enlarged ? 'Ajustar imagen' : 'Ampliar imagen')
}
function showSlide(next) {
  index = (next + slides.length) % slides.length
  const [key, title, description] = slides[index]
  setZoom(false)
  select('#slide-title').textContent = title
  select('.viewport img').src = source(key, dark)
  select('.viewport img').alt = title + ' en Roza - Contabilidad'
  select('.caption small').textContent = (index + 1) + ' / ' + slides.length + ' · Datos de ejemplo'
  select('.caption p').textContent = description
}
for (const button of all('[data-slide]')) {
  button.onclick = () => {
    dark = button.dataset.slide === 'tema' ? select('[name="modo"]:checked').value === 'oscuro' : isNight()
    mode.setAttribute('aria-pressed', String(dark))
    showSlide(slides.findIndex(item => item[0] === button.dataset.slide))
    tour.showModal()
  }
}
select('#prev').onclick = () => showSlide(index - 1)
select('#next').onclick = () => showSlide(index + 1)
select('#close-tour').onclick = () => tour.close()
mode.onclick = () => {
  dark = !dark
  mode.setAttribute('aria-pressed', String(dark))
  select('.viewport img').src = source(slides[index][0], dark)
}
zoom.onclick = select('.viewport img').onclick = () => setZoom(!viewport.classList.contains('enlarged'))
tour.addEventListener('keydown', event => {
  if (viewport.classList.contains('enlarged')) return
  if (event.key === 'ArrowLeft') showSlide(index - 1)
  if (event.key === 'ArrowRight') showSlide(index + 1)
})
tour.onclick = event => {
  if (event.target !== tour) return
  const rect = tour.getBoundingClientRect()
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) tour.close()
}


const theme = select('.theme')
function isNight() {
  return document.documentElement.dataset.theme === 'oscuro'
}
const sampleModes = all('input[name="modo"]')
let sampleCustomized = false
for (const radio of sampleModes) radio.onchange = () => { sampleCustomized = true }

function reflectTheme() {
  if (!sampleCustomized) {
    for (const radio of sampleModes) radio.checked = radio.value === (isNight() ? 'oscuro' : 'claro')
  }
  theme.setAttribute('aria-checked', String(isNight()))
  theme.title = isNight() ? 'Usar modo claro' : 'Usar modo nocturno'
  select('.app-window img').src = source(preview.dataset.slide, isNight())
  select('.screen img').src = source(gallery.dataset.slide, isNight())
}
theme.onclick = () => {
  const value = isNight() ? 'claro' : 'oscuro'
  document.documentElement.dataset.theme = value
  try { localStorage.setItem('roza-web-tema', value) } catch {}
  reflectTheme()
}
reflectTheme()

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
const header = select('header')
function scrollHeader() {
  header.classList.toggle('scrolled', scrollY > 20)
}
scrollHeader()
window.addEventListener('scroll', scrollHeader, { passive: true })
function reveal(element) {
  if (reduceMotion.matches || !element.animate) return
  element.animate([
    {opacity:.3, transform:'translateY(14px)'},
    {opacity:1, transform:'translateY(0)'}
  ], { duration:400, easing:'ease-out' })
}
// En navegadores sin animaciones ligadas al desplazamiento, usar una entrada sencilla.
if ('IntersectionObserver' in window && !reduceMotion.matches && !CSS.supports('(animation-timeline: view()) and (animation-range: entry 0% entry 70%)')) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      entry.target.classList.add('revealed')
      observer.unobserve(entry.target)
    }
  }, { rootMargin: '0px 0px -8% 0px' })
  for (const element of all('.features .center, .split, .gallery .center, .screen, .extras article, .appearance > div, .plan, .about, .faq, .closing h2')) {
    observer.observe(element)
  }
}

if ('IntersectionObserver' in window) {
  const links = all('#links a[href^="#"]')
  const sections = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const link = select('#links a[href="#' + entry.target.id + '"]')
      if (entry.isIntersecting) link.setAttribute('aria-current', 'location')
      else link.removeAttribute('aria-current')
    }
  }, { rootMargin: '-21% 0px -78% 0px' })
  for (const link of links) sections.observe(select(link.hash))
}
