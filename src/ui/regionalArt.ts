// Real location references for large artwork surfaces; local painted
// alternatives remain available if a remote image cannot load.
import pr from '../assets/pr-hero.webp'
import mx from '../assets/mx-hero.webp'
import es from '../assets/es-hero.webp'
interface ArtSource { full: string; small: string; width: number; label: string; page: string; license: string; author: string }
const sources: Record<string, ArtSource> = {
  [mx]: {
    full: 'https://upload.wikimedia.org/wikipedia/commons/7/79/Guanajuato_vista_panor%C3%A1mica_-_C%C3%BApulas%2C_torres_y_casas.jpg',
    small: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/79/Guanajuato_vista_panor%C3%A1mica_-_C%C3%BApulas%2C_torres_y_casas.jpg/1280px-Guanajuato_vista_panor%C3%A1mica_-_C%C3%BApulas%2C_torres_y_casas.jpg',
    width: 3837, label: 'Guanajuato, Mexico', author: 'Juan Carlos Fonseca Mata',
    page: 'https://commons.wikimedia.org/wiki/File:Guanajuato_vista_panor%C3%A1mica_-_C%C3%BApulas,_torres_y_casas.jpg',
    license: 'https://creativecommons.org/licenses/by-sa/4.0/',
  },
  [es]: {
    full: 'https://upload.wikimedia.org/wikipedia/commons/d/d2/Flower-Laden_Patio_-_Cordoba%2C_Spain.jpg',
    small: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d2/Flower-Laden_Patio_-_Cordoba%2C_Spain.jpg/1280px-Flower-Laden_Patio_-_Cordoba%2C_Spain.jpg',
    width: 3456, label: 'Córdoba, Spain', author: 'Adam Jones',
    page: 'https://commons.wikimedia.org/wiki/File:Flower-Laden_Patio_-_Cordoba,_Spain.jpg',
    license: 'https://creativecommons.org/licenses/by-sa/2.0/',
  },
}
const localSizes: Record<string, [number,number]> = { [pr]: [1672,941], [mx]: [623,623], [es]: [625,625] }
document.addEventListener('error', (event) => {
  const image = event.target
  if (!(image instanceof HTMLImageElement) || !image.hasAttribute('data-regional-photo')) return
  image.removeAttribute('data-regional-photo')
  image.removeAttribute('srcset')
  image.classList.add('local-art')
  const credit = image.parentElement?.querySelector<HTMLElement>('.art-credit')
  if (credit) credit.hidden = true
}, true)
export function regionalArt(url: string, classes = '', photo = true): string {
  const source = photo ? sources[url] : undefined
  const [w,h] = localSizes[url] ?? [1000,1000]
  const srcset = source ? ` srcset="${source.small} 1280w, ${source.full} ${source.width}w" sizes="(max-width: 720px) 100vw, (max-width: 1100px) 70vw, 850px" data-regional-photo` : ''
  const credit = source ? `<span class="art-credit"><a href="${source.page}" target="_blank" rel="noopener noreferrer">${source.label} · ${source.author}</a> · <a href="${source.license}" target="_blank" rel="noopener noreferrer">CC BY-SA</a></span>` : ''
  return `<span class="regional-art ${classes}"><img class="${source ? '' : 'local-art'}" src="${url}"${srcset} style="--native-w:${w}px;--native-h:${h}px" alt="" decoding="async" referrerpolicy="no-referrer">${credit}</span>`
}
