import React from 'react';
import { UnifiedAvatarDisplay } from './UnifiedAvatarDisplay';
import { cn } from '@/lib/utils';

interface BaseAvatarProps {
  foto_siswa?: string | null;
  foto_url?: string | null;
  avatar_url?: string | null;
  name?: string | null;
  userId?: string;
  className?: string;
  onImageClick?: () => void;
}

// Specialized avatar for table rows
export function TableRowAvatar({ className, ...props }: BaseAvatarProps) {
  return (
    <UnifiedAvatarDisplay
      {...props}
      size="sm"
      showPhotoIndicator={true}
      showHoverEffects={true}
      borderStyle="default"
      className={cn('transition-all duration-200', className)}
    />
  );
}

// Specialized avatar for cards
export function CardAvatar({ className, ...props }: BaseAvatarProps) {
  return (
    <UnifiedAvatarDisplay
      {...props}
      size="md"
      showPhotoIndicator={true}
      showHoverEffects={true}
      borderStyle="thick"
      className={cn('shadow-sm', className)}
    />
  );
}

// Specialized avatar for detail views (portrait mode)
export function DetailPortraitAvatar({ 
  className, 
  showEditButton = false,
  onEditClick,
  ...props 
}: BaseAvatarProps & { 
  showEditButton?: boolean;
  onEditClick?: () => void;
}) {
  return (
    <UnifiedAvatarDisplay
      {...props}
      size="portrait"
      showPhotoIndicator={true}
      showStatusBadge={true}
      showEditButton={showEditButton}
      showHoverEffects={true}
      borderStyle="thick"
      onEditClick={onEditClick}
      className={cn('shadow-lg', className)}
    />
  );
}

// Large profile avatar for headers
export function ProfileHeaderAvatar({ className, ...props }: BaseAvatarProps) {
  return (
    <UnifiedAvatarDisplay
      {...props}
      size="xl"
      showPhotoIndicator={true}
      showStatusBadge={true}
      showHoverEffects={true}
      borderStyle="thick"
      className={cn('shadow-md', className)}
    />
  );
}

// CV/Print avatar (square format)
export function CVAvatar({ className, ...props }: BaseAvatarProps) {
  return (
    <UnifiedAvatarDisplay
      {...props}
      size="xl"
      showPhotoIndicator={false}
      showHoverEffects={false}
      borderStyle="thick"
      className={cn('rounded-sm', className)}
    />
  );
}