import type { FilterId } from '../types'

export const FILTERS: { id: FilterId; name: string; css: string }[] = [
  { id: 'none', name: '원본', css: 'none' },
  { id: 'warm', name: '따뜻하게', css: 'sepia(.25) saturate(1.3) hue-rotate(-10deg)' },
  { id: 'cool', name: '시원하게', css: 'saturate(1.1) hue-rotate(15deg) brightness(1.05)' },
  { id: 'vivid', name: '선명하게', css: 'saturate(1.6) contrast(1.1)' },
  { id: 'vintage', name: '빈티지', css: 'sepia(.5) contrast(.9) brightness(1.05)' },
  { id: 'mono', name: '흑백', css: 'grayscale(1) contrast(1.1)' },
]

export const filterCss = (id?: FilterId) => FILTERS.find((f) => f.id === id)?.css ?? 'none'
