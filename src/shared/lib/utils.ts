import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Merge Tailwind class names safely.
 *
 * Combines conditional classes (via clsx) and resolves conflicting Tailwind
 * utilities so the last one wins (via tailwind-merge).
 *
 *   cn('px-2 py-1', condition && 'bg-brand', props.className)
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}
