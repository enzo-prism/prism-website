import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

// Teach tailwind-merge the Prism type and colour utilities (app/globals.css)
// so `cn('text-title text-subtle')` keeps both: one is a type size, the other
// a colour. Without this both read as text colours and one gets dropped.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [
        'text-display',
        'text-hero',
        'text-title',
        'text-heading',
        'text-lead',
        'text-eyebrow',
      ],
      'text-color': ['text-subtle', 'text-paper'],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
