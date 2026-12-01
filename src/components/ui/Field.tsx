import { forwardRef, useId } from 'react'
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'

type FieldProps = { label: string; hint?: string; children: ReactNode }
function Field({ label, hint, children }: FieldProps) { return <label className="ui-field"><span className="ui-label">{label}</span>{children}{hint && <span className="ui-hint">{hint}</span>}</label> }

type InputProps = InputHTMLAttributes<HTMLInputElement> & { label?: string; hint?: string }
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input({ label, hint, className = '', id, ...props }, ref) {
  const generatedId = useId(); const input = <input ref={ref} id={id ?? generatedId} className={`ui-input ${className}`} {...props} />
  return label ? <Field label={label} hint={hint}>{input}</Field> : input
})

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; hint?: string }
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea({ label, hint, className = '', id, ...props }, ref) {
  const generatedId = useId(); const textarea = <textarea ref={ref} id={id ?? generatedId} className={`ui-textarea ${className}`} {...props} />
  return label ? <Field label={label} hint={hint}>{textarea}</Field> : textarea
})

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & { label?: string; hint?: string }
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select({ label, hint, className = '', id, children, ...props }, ref) {
  const generatedId = useId(); const select = <select ref={ref} id={id ?? generatedId} className={`ui-select ${className}`} {...props}>{children}</select>
  return label ? <Field label={label} hint={hint}>{select}</Field> : select
})
