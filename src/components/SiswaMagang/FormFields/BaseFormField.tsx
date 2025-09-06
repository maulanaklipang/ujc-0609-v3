
import React, { useEffect, useState } from 'react';
import { UseFormReturn, FieldPath } from 'react-hook-form';
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FormData } from '@/hooks/useSiswaMagangForm';
import { cn } from '@/lib/utils';

interface Option {
  id: string;
  label: string;
  value: string;
}

interface BaseFormFieldProps {
  form: UseFormReturn<FormData>;
  name: FieldPath<FormData>;
  label: string;
  type?: 'text' | 'email' | 'number' | 'date' | 'textarea' | 'select';
  placeholder?: string;
  options?: Option[];
  required?: boolean;
  showChangeIndicator?: boolean;
  selectedLabel?: string; // Add this for pre-selected display value
}

export function BaseFormField({
  form,
  name,
  label,
  type = 'text',
  placeholder,
  options = [],
  required = false,
  showChangeIndicator = true,
  selectedLabel
}: BaseFormFieldProps) {
  const [initialValue, setInitialValue] = useState<string>('');
  const [hasChanged, setHasChanged] = useState(false);
  const currentValue = form.watch(name) || '';

  // Track initial value and changes
  useEffect(() => {
    const initial = form.getValues(name) || '';
    setInitialValue(initial);
    setHasChanged(false);
  }, [form.formState.isSubmitSuccessful]);

  useEffect(() => {
    if (showChangeIndicator) {
      setHasChanged(currentValue !== initialValue);
    }
  }, [currentValue, initialValue, showChangeIndicator]);

  console.log(`BaseFormField render for ${name}:`, {
    type,
    currentValue,
    initialValue,
    hasChanged,
    options: options?.length || 0,
    optionsData: options
  });

  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem className="relative">
          <FormLabel className="flex items-center gap-2">
            {label} 
            {required && <span className="text-destructive">*</span>}
            {hasChanged && showChangeIndicator && (
              <div className="flex items-center gap-1">
                <div className="h-1.5 w-1.5 bg-warning rounded-full"></div>
                <span className="text-xs text-warning">Diubah</span>
              </div>
            )}
          </FormLabel>
          <FormControl>
            {type === 'select' ? (
              <Select
                value={field.value || ''}
                onValueChange={field.onChange}
              >
                <SelectTrigger className={cn(
                  hasChanged && showChangeIndicator && "border-warning/50 bg-warning/5"
                )}>
                  <SelectValue placeholder={placeholder || `Pilih ${label.toLowerCase()}`}>
                    {field.value ? (
                      options.length > 0 ? (
                        options.find(opt => opt.value === field.value)?.label || selectedLabel || `ID: ${field.value}`
                      ) : (
                        selectedLabel || `Loading...`
                      )
                    ) : (
                      placeholder || `Pilih ${label.toLowerCase()}`
                    )}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {options.map((option) => (
                    <SelectItem key={option.id} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : type === 'textarea' ? (
              <Textarea
                placeholder={placeholder}
                {...field}
                value={field.value || ''}
                className={cn(
                  hasChanged && showChangeIndicator && "border-warning/50 bg-warning/5"
                )}
              />
            ) : (
              <Input
                type={type}
                placeholder={placeholder}
                {...field}
                value={field.value || ''}
                className={cn(
                  hasChanged && showChangeIndicator && "border-warning/50 bg-warning/5"
                )}
              />
            )}
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
