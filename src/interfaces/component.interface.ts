import type { ReactNode } from 'react'

export interface SelectOption {
  value: string
  label: string
}

export interface TableColumn<T> {
  key: keyof T & string
  label: string
  align?: 'left' | 'center' | 'right'
  // Optional: use this to show something other than the plain value
  render?: (row: T) => ReactNode
}
