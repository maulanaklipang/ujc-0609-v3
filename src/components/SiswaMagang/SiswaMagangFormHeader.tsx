
import React from 'react';
import { UnifiedAvatarDisplay } from '@/components/ui/UnifiedAvatarDisplay';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { UseFormReturn } from 'react-hook-form';
import { FormData } from '@/hooks/useSiswaMagangForm';
import { ImageUpload } from './ImageUpload';

interface SiswaMagangFormHeaderProps {
  form: UseFormReturn<FormData>;
}

export function SiswaMagangFormHeader({ form }: SiswaMagangFormHeaderProps) {
  const avatarValue = form.watch('avatar_url');
  
  return (
    <div className="flex items-center space-x-6 mb-6 p-4 bg-muted/50 rounded-lg">
      <UnifiedAvatarDisplay
        avatar_url={avatarValue}
        name="Siswa"
        size="xl"
        showPhotoIndicator={true}
        borderStyle="thick"
      />
      <div className="flex-1">
        <FormField
          control={form.control}
          name="avatar_url"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-base font-medium">Foto Siswa</FormLabel>
              <FormControl>
                <ImageUpload
                  value={field.value || ''}
                  onChange={(url) => {
                    console.log('Image URL changed:', url ? 'Image uploaded' : 'Image removed');
                    field.onChange(url);
                  }}
                  label="Upload Foto Siswa"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    </div>
  );
}
