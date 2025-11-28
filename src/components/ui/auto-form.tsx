
"use client"

import { useFormContext } from "react-hook-form"

import { FormField, FormControl, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input, PasswordInput } from "@/components/ui/input"

export interface AutoFormField {
  name: string;
  label: string;
  type?: 'text' | 'email' | 'password';
  placeholder?: string;
  required?: boolean;
  component?: React.ComponentType<any>;
  inputProps?: React.InputHTMLAttributes<HTMLInputElement>;
  rightLabel?: React.ReactNode;
}

interface AutoFormProps {
  fields: AutoFormField[];
}

export function AutoForm({ fields }: AutoFormProps) {
  const form = useFormContext();

  return (
    <>
      {fields.map((field) => {
        const { name, label, type = 'text', placeholder, rightLabel, ...rest } = field;
        
        let InputComponent;
        switch (type) {
          case 'password':
            InputComponent = PasswordInput;
            break;
          default:
            InputComponent = Input;
        }

        return (
          <FormField
            key={name}
            control={form.control}
            name={name}
            render={({ field }) => (
              <FormItem>
                <div className="flex items-center">
                  <FormLabel>{label}</FormLabel>
                  {rightLabel}
                </div>
                <FormControl>
                  <InputComponent 
                    type={type} 
                    placeholder={placeholder}
                    {...field}
                    {...rest.inputProps}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )
      })}
    </>
  )
}
