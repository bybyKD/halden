import type {InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes} from 'react';
import {useId} from 'react';
import {cn} from '../../lib/cn';

const FIELD_BASE =
  'w-full rounded-none border border-hairline bg-paper px-3 text-[15px] text-ink outline-none transition-colors duration-200 ease-halden placeholder:text-muted/70 focus:border-blue';

interface FieldProps {
  label?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
}

export function Field({label, hint, error, required, children}: FieldProps) {
  return (
    <label className="block">
      {label && (
        <span className="mb-1.5 block text-[13px] font-medium text-ink">
          {label}
          {required && <span className="text-blue"> *</span>}
        </span>
      )}
      {children}
      {hint && !error && <span className="mt-1 block text-[12.5px] text-muted">{hint}</span>}
      {error && <span className="mt-1 block text-[12.5px] text-danger">{error}</span>}
    </label>
  );
}

export function Input({className, ...rest}: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(FIELD_BASE, 'h-11', className)} {...rest} />;
}

export function Textarea({className, rows = 3, ...rest}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea rows={rows} className={cn(FIELD_BASE, 'py-2.5', className)} {...rest} />;
}

export function Select({className, children, ...rest}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cn(FIELD_BASE, 'h-11 appearance-none pr-8', className)} {...rest}>
      {children}
    </select>
  );
}

export function useFieldId() {
  return useId();
}
