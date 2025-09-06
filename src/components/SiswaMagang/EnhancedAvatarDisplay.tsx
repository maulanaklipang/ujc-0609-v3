import React from 'react';
import { UnifiedAvatarDisplay } from '@/components/ui/UnifiedAvatarDisplay';
import { cn } from '@/lib/utils';

interface EnhancedAvatarDisplayProps {
  name?: string;
  avatarUrl?: string | null;
  photoUrl?: string | null;
  foto_siswa?: string | null;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl';
  showEditButton?: boolean;
  showPhotoIndicator?: boolean;
  showStatusBadge?: boolean;
  onEditClick?: () => void;
  onImageClick?: () => void;
  className?: string;
  status?: 'verified' | 'pending' | 'none';
  userId?: string;
}

export function EnhancedAvatarDisplay({
  name = 'User',
  avatarUrl,
  photoUrl,
  foto_siswa,
  size = 'lg',
  showEditButton = false,
  showPhotoIndicator = true,
  showStatusBadge = false,
  onEditClick,
  onImageClick,
  className,
  status = 'none',
  userId
}: EnhancedAvatarDisplayProps) {
  return (
    <UnifiedAvatarDisplay
      foto_siswa={foto_siswa}
      foto_url={photoUrl}
      avatar_url={avatarUrl}
      name={name}
      size={size}
      showPhotoIndicator={showPhotoIndicator}
      showEditButton={showEditButton}
      showStatusBadge={showStatusBadge}
      onEditClick={onEditClick}
      onImageClick={onImageClick}
      className={className}
      userId={userId}
      borderStyle="thick"
      showHoverEffects={true}
    />
  );
}