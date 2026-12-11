import { ChevronDown } from 'lucide-react'
import type { ComponentProps } from 'react'
import { cn } from '../../lib/utils'

// Native selection semantics with the same visual language as the other controls.
export function NativeSelect({ className, children, ...props }: ComponentProps<'select'>) {
  return (
    <span className="native-select">
      <select className={cn('select-input', className)} {...props}>
        {children}
      </select>
      <ChevronDown className="size-4" aria-hidden="true" />
    </span>
  )
}
