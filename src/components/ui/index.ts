// Enhanced avatar components with better photo priority and status display

export { UnifiedAvatarDisplay } from './UnifiedAvatarDisplay';
export { useUnifiedAvatar } from '../../hooks/useUnifiedAvatar';
export { useUnifiedAvatarEnhanced } from '../../hooks/useUnifiedAvatarEnhanced';
export { AvatarDataService } from '../../services/avatarDataService';

// Specialized avatar variants for different use cases
export { 
  TableRowAvatar, 
  CardAvatar, 
  DetailPortraitAvatar, 
  ProfileHeaderAvatar,
  CVAvatar 
} from './AvatarVariants';

// Re-export original Avatar components for compatibility
export { Avatar, AvatarImage, AvatarFallback } from './avatar';