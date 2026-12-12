import React from 'react';
import { UseFormRegisterReturn } from 'react-hook-form';

interface FormInputProps {
  id: string;
  label: string;
  type?: 'text' | 'email' | 'tel' | 'textarea';
  placeholder?: string;
  required?: boolean;
  error?: string;
  registration: UseFormRegisterReturn;
  rows?: number;
  disabled?: boolean;
}

export const FormInput: React.FC<FormInputProps> = ({
  id,
  label,
  type = 'text',
  placeholder,
  required = false,
  error,
  registration,
  rows = 4,
  disabled = false,
}) => {
  const baseClass =
    'w-full rounded-xl border bg-[#FAF8F5]/60 px-4 py-2.5 text-sm text-[#1F1D1B] transition focus:bg-white focus:outline-none focus:ring-2 ' +
    (error
      ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
      : 'border-[#D9CEBD] focus:border-[#9A7B4F] focus:ring-[#9A7B4F]/20');

  return (
    <div>
      <label
        htmlFor={id}
        className="block text-xs font-semibold uppercase tracking-wider text-[#4A453F] mb-1.5"
      >
        {label} {required && <span className="text-[#9A7B4F]">*</span>}
      </label>

      {type === 'textarea' ? (
        <textarea
          id={id}
          rows={rows}
          placeholder={placeholder}
          disabled={disabled}
          {...registration}
          className={baseClass}
        />
      ) : (
        <input
          id={id}
          type={type}
          placeholder={placeholder}
          disabled={disabled}
          {...registration}
          className={baseClass}
        />
      )}

      {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
    </div>
  );
};
