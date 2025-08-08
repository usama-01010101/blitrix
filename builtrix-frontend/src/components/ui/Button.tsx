import type { ButtonHTMLAttributes, ReactNode } from 'react'

type ButtonProps = {
  children: ReactNode
  isLoading?: boolean
} & ButtonHTMLAttributes<HTMLButtonElement>

export default function Button({ children, isLoading, disabled, className = '', ...rest }: ButtonProps) {
  const isDisabled = disabled || isLoading
  return (
    <button
      {...rest}
      disabled={isDisabled}
      className={`btn-primary ${isDisabled ? 'opacity-60 cursor-not-allowed' : 'hover:brightness-110 cursor-pointer'} ${className}`}
    >
      {isLoading ? 'Please wait…' : children}
    </button>
  )
}
