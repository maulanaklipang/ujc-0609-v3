import React, { useState, useCallback } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { User, Camera, Edit2, Eye, EyeOff, Shield, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AvatarDataService } from '@/services/avatarDataService';

type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl' | 'portrait';
type PhotoStatus = 'verified' | 'pending' | 'none';

interface UnifiedAvatarDisplayProps {
  // Photo sources (in priority order)
  foto_siswa?: string | null;
  foto_url?: string | null;
  avatar_url?: string | null;
  
  // Display options
  name?: string | null;
  size?: AvatarSize;
  showPhotoIndicator?: boolean;
  showEditButton?: boolean;
  showStatusBadge?: boolean;
  showHoverEffects?: boolean;
  
  // Event handlers
  onEditClick?: () => void;
  onImageClick?: () => void;
  
  // Styling
  className?: string;
  borderStyle?: 'default' | 'thick' | 'none';
  
  // Accessibility
  alt?: string;
  userId?: string; // For caching
}

const sizeConfig = {
  xs: {
    avatar: 'w-6 h-6',
    icon: 'w-3 h-3',
    indicator: 'w-2 h-2',
    edit: 'w-3 h-3',
    text: 'text-2xs'
  },
  portrait: {
    avatar: 'w-48 h-60',
    icon: 'w-16 h-16',
    indicator: 'w-6 h-6',
    edit: 'w-8 h-8',
    text: 'text-2xl'
  },
  sm: {
    avatar: 'w-8 h-8',
    icon: 'w-4 h-4',
    indicator: 'w-2.5 h-2.5',
    edit: 'w-3 h-3',
    text: 'text-xs'
  },
  md: {
    avatar: 'w-10 h-10',
    icon: 'w-5 h-5',
    indicator: 'w-3 h-3',
    edit: 'w-4 h-4',
    text: 'text-sm'
  },
  lg: {
    avatar: 'w-16 h-16',
    icon: 'w-8 h-8',
    indicator: 'w-4 h-4',
    edit: 'w-5 h-5',
    text: 'text-base'
  },
  xl: {
    avatar: 'w-20 h-20',
    icon: 'w-10 h-10',
    indicator: 'w-5 h-5',
    edit: 'w-6 h-6',
    text: 'text-lg'
  },
  xxl: {
    avatar: 'w-32 h-32',
    icon: 'w-16 h-16',
    indicator: 'w-6 h-6',
    edit: 'w-8 h-8',
    text: 'text-xl'
  }
};

const borderConfig = {
  default: 'border-2 border-border',
  thick: 'border-4 border-background',
  none: 'border-0'
};

export function UnifiedAvatarDisplay({
  foto_siswa,
  foto_url,
  avatar_url,
  name,
  size = 'md',
  showPhotoIndicator = true,
  showEditButton = false,
  showStatusBadge = false,
  showHoverEffects = true,
  onEditClick,
  onImageClick,
  className,
  borderStyle = 'default',
  alt,
  userId
}: UnifiedAvatarDisplayProps) {
  const [imageError, setImageError] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  // Resolve photo using service
  const photoStatus = AvatarDataService.resolvePhotoUrl(
    { foto_siswa, foto_url, avatar_url },
    userId
  );

  const hasPhoto = photoStatus.hasPhoto && !imageError;
  const fallbackText = AvatarDataService.generateFallbackText(name);
  const verificationStatus = AvatarDataService.getVerificationStatus(photoStatus.source);
  
  const config = sizeConfig[size];

  const handleImageError = useCallback(() => {
    console.log('UnifiedAvatarDisplay: Image failed to load for:', name, {
      foto_siswa,
      foto_url,
      avatar_url,
      resolvedPhotoUrl: photoStatus.photoUrl,
      source: photoStatus.source
    });
    setImageError(true);
  }, [name, foto_siswa, foto_url, avatar_url, photoStatus]);

  const handleImageClick = useCallback(() => {
    if (onImageClick && hasPhoto) {
      onImageClick();
    }
  }, [onImageClick, hasPhoto]);

  const getStatusColor = () => {
    switch (verificationStatus) {
      case 'verified':
        return 'bg-success border-success-foreground';
      case 'pending':
        return 'bg-warning border-warning-foreground';
      default:
        return hasPhoto ? 'bg-primary border-primary-foreground' : 'bg-muted border-muted-foreground';
    }
  };

  const getStatusIcon = () => {
    switch (verificationStatus) {
      case 'verified':
        return <Shield className={cn(config.indicator, 'text-success-foreground')} />;
      case 'pending':
        return <AlertCircle className={cn(config.indicator, 'text-warning-foreground')} />;
      default:
        return hasPhoto ? <Camera className={cn(config.indicator, 'text-primary-foreground')} /> : null;
    }
  };

  const getStatusBadgeText = () => {
    switch (verificationStatus) {
      case 'verified':
        return 'Terverifikasi';
      case 'pending':
        return 'Menunggu Verifikasi';
      default:
        return hasPhoto ? 'Foto Tersedia' : 'Tidak Ada Foto';
    }
  };

  return (
    <div 
      className={cn('relative group', className)}
      onMouseEnter={() => showHoverEffects && setIsHovered(true)}
      onMouseLeave={() => showHoverEffects && setIsHovered(false)}
    >
        <Avatar 
        className={cn(
          config.avatar,
          borderConfig[borderStyle],
          'transition-all duration-200 shadow-sm',
          showHoverEffects && isHovered && 'scale-105 shadow-md',
          hasPhoto ? 'border-primary/20' : 'border-muted/20',
          onImageClick && hasPhoto && 'cursor-pointer hover:ring-2 hover:ring-primary/20',
          size === 'portrait' && 'rounded-lg overflow-hidden'
        )}
        onClick={handleImageClick}
      >
        <AvatarImage 
          src={photoStatus.photoUrl || ''} 
          alt={alt || `Foto ${name || 'User'}`}
          className="object-cover transition-all duration-200"
          onError={handleImageError}
        />
        <AvatarFallback className={cn(
          'text-primary-foreground font-semibold transition-all duration-200',
          config.text,
          hasPhoto ? 'bg-primary/10' : 'bg-primary'
        )}>
          {hasPhoto ? (
            <User className={config.icon} />
          ) : (
            fallbackText
          )}
        </AvatarFallback>
      </Avatar>

      {/* Photo/Status Indicator */}
      {showPhotoIndicator && (
        <div className={cn(
          'absolute -bottom-0.5 -right-0.5 rounded-full border-2 border-background flex items-center justify-center shadow-sm transition-all duration-200',
          config.indicator,
          getStatusColor()
        )}>
          {getStatusIcon()}
        </div>
      )}

      {/* Edit Button */}
      {showEditButton && onEditClick && (
        <Button
          size="sm"
          variant="secondary"
          className={cn(
            'absolute -top-1 -right-1 rounded-full p-0 shadow-sm opacity-0 group-hover:opacity-100 transition-all duration-200',
            config.edit
          )}
          onClick={onEditClick}
        >
          <Edit2 className="w-2.5 h-2.5" />
        </Button>
      )}

      {/* Status Badge on Hover */}
      {showStatusBadge && isHovered && (
        <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 z-10">
          <Badge 
            variant={verificationStatus === 'verified' ? 'default' : 'secondary'}
            className="text-xs whitespace-nowrap animate-in fade-in-0 zoom-in-95 duration-200"
          >
            {getStatusBadgeText()}
          </Badge>
        </div>
      )}

      {/* Large Avatar Hover Overlay */}
      {(size === 'xl' || size === 'xxl') && isHovered && hasPhoto && onImageClick && (
        <div className="absolute inset-0 bg-black/20 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer">
          <Eye className={cn(config.edit, 'text-white')} />
        </div>
      )}
    </div>
  );
}