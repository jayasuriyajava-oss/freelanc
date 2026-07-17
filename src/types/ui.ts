// ============================================================
// Global UI Types — Single source of truth for all components
// ============================================================

export type Size = 'xs' | 'sm' | 'md' | 'lg' | 'xl'
export type Variant =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'destructive'
  | 'ghost'
  | 'outline'
  | 'link'
  | 'success'
  | 'warning'

export type ColorScheme = 'light' | 'dark' | 'system'
export type Placement = 'top' | 'bottom' | 'left' | 'right'
export type Align = 'start' | 'center' | 'end'
export type Orientation = 'horizontal' | 'vertical'

export interface BaseProps {
  className?: string
  id?: string
}

export interface LoadableProps {
  isLoading?: boolean
}

export interface DisableableProps {
  disabled?: boolean
}
