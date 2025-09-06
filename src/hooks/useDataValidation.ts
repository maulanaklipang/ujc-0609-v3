import { useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';

interface ValidationRule {
  field: string;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  custom?: (value: any) => boolean | string;
}

interface ValidationOptions {
  showToast?: boolean;
  stopOnFirstError?: boolean;
}

export function useDataValidation() {
  const { toast } = useToast();

  const validateData = useCallback((
    data: Record<string, any>,
    rules: ValidationRule[],
    options: ValidationOptions = {}
  ) => {
    const { showToast = true, stopOnFirstError = false } = options;
    const errors: Record<string, string> = {};

    for (const rule of rules) {
      const value = data[rule.field];
      
      // Required field validation
      if (rule.required && (!value || (typeof value === 'string' && value.trim() === ''))) {
        errors[rule.field] = `${rule.field} is required`;
        if (stopOnFirstError) break;
        continue;
      }

      // Skip other validations if field is empty and not required
      if (!value && !rule.required) continue;

      // Minimum length validation
      if (rule.minLength && typeof value === 'string' && value.length < rule.minLength) {
        errors[rule.field] = `${rule.field} must be at least ${rule.minLength} characters`;
        if (stopOnFirstError) break;
        continue;
      }

      // Maximum length validation
      if (rule.maxLength && typeof value === 'string' && value.length > rule.maxLength) {
        errors[rule.field] = `${rule.field} must be no more than ${rule.maxLength} characters`;
        if (stopOnFirstError) break;
        continue;
      }

      // Pattern validation
      if (rule.pattern && typeof value === 'string' && !rule.pattern.test(value)) {
        errors[rule.field] = `${rule.field} has invalid format`;
        if (stopOnFirstError) break;
        continue;
      }

      // Custom validation
      if (rule.custom) {
        const customResult = rule.custom(value);
        if (customResult !== true) {
          errors[rule.field] = typeof customResult === 'string' ? customResult : `${rule.field} is invalid`;
          if (stopOnFirstError) break;
        }
      }
    }

    const isValid = Object.keys(errors).length === 0;

    if (!isValid && showToast) {
      const firstError = Object.values(errors)[0];
      toast({
        title: "Validation Error",
        description: firstError,
        variant: "destructive",
      });
    }

    return {
      isValid,
      errors,
      errorCount: Object.keys(errors).length
    };
  }, [toast]);

  // Pre-defined validation rule sets
  const kumiaiValidationRules: ValidationRule[] = [
    { field: 'nama', required: true, minLength: 2, maxLength: 100 },
    { field: 'kode', required: true, minLength: 2, maxLength: 20, pattern: /^[A-Z0-9_-]+$/ },
    { field: 'email', pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
    { field: 'telepon', pattern: /^[\d\-\+\(\)\s]+$/ },
    { field: 'status', custom: (value) => ['Aktif', 'Tidak Aktif', 'Draft'].includes(value) || 'Invalid status value' }
  ];

  const perusahaanValidationRules: ValidationRule[] = [
    { field: 'nama', required: true, minLength: 2, maxLength: 100 },
    { field: 'kode', required: true, minLength: 2, maxLength: 20, pattern: /^[A-Z0-9_-]+$/ },
    { field: 'email', pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
    { field: 'telepon', pattern: /^[\d\-\+\(\)\s]+$/ },
    { field: 'status', custom: (value) => ['Aktif', 'Tidak Aktif', 'Draft'].includes(value) || 'Invalid status value' }
  ];

  const programValidationRules: ValidationRule[] = [
    { field: 'nama', required: true, minLength: 2, maxLength: 100 },
    { field: 'kode', required: true, minLength: 2, maxLength: 20, pattern: /^[A-Z0-9_-]+$/ },
    { field: 'durasi', custom: (value) => (!value || (typeof value === 'number' && value > 0)) || 'Duration must be a positive number' },
    { field: 'kuota', custom: (value) => (!value || (typeof value === 'number' && value > 0)) || 'Quota must be a positive number' },
    { field: 'status', custom: (value) => ['Aktif', 'Tidak Aktif', 'Draft', 'Selesai'].includes(value) || 'Invalid status value' }
  ];

  const jenisKerjaValidationRules: ValidationRule[] = [
    { field: 'nama', required: true, minLength: 2, maxLength: 100 },
    { field: 'kode', required: true, minLength: 2, maxLength: 20, pattern: /^[A-Z0-9_-]+$/ },
    { field: 'tingkat_kesulitan', custom: (value) => (!value || ['Mudah', 'Menengah', 'Sulit'].includes(value)) || 'Invalid difficulty level' },
    { field: 'gaji_minimal', custom: (value) => (!value || (typeof value === 'number' && value >= 0)) || 'Minimum salary must be non-negative' },
    { field: 'gaji_maksimal', custom: (value) => (!value || (typeof value === 'number' && value >= 0)) || 'Maximum salary must be non-negative' }
  ];

  const lpkMitraValidationRules: ValidationRule[] = [
    { field: 'nama_lpk', required: true, minLength: 2, maxLength: 100 },
    { field: 'kode', required: true, minLength: 2, maxLength: 20, pattern: /^[A-Z0-9_-]+$/ },
    { field: 'email', pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
    { field: 'phone', pattern: /^[\d\-\+\(\)\s]+$/ },
    { field: 'status', custom: (value) => (!value || ['Aktif', 'Tidak Aktif', 'Draft'].includes(value)) || 'Invalid status value' }
  ];

  return {
    validateData,
    kumiaiValidationRules,
    perusahaanValidationRules,
    programValidationRules,
    jenisKerjaValidationRules,
    lpkMitraValidationRules,
  };
}