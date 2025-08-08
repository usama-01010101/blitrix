import { useField } from 'formik'
import type { InputHTMLAttributes } from 'react'

type InputFieldProps = {
  label: string
  name: string
  placeholder?: string
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'name' | 'placeholder'>

export default function InputField({ label, name, placeholder, type = 'text', ...rest }: InputFieldProps) {
  const [field, meta] = useField<string>(name)
  const hasError = Boolean(meta.touched && meta.error)

  return (
    <div className="w-full">
      <label htmlFor={name} className="form-label">
        {label}
        <span className="text-red-500 ml-1">*</span>
      </label>
      <input
        id={name}
        {...field}
        {...rest}
        type={type}
        placeholder={placeholder}
        className={`input-base ${hasError ? 'input-error' : ''}`}
        aria-invalid={hasError}
        aria-describedby={hasError ? `${name}-error` : undefined}
      />
      {hasError && (
        <p id={`${name}-error`} className="mt-1 text-sm text-red-400">{meta.error}</p>
      )}
    </div>
  )
}
