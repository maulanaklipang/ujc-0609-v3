import { useMemo } from 'react';
import { AvatarDataService } from '@/services/avatarDataService';

interface UseUnifiedAvatarProps {
  foto_siswa?: string | null;
  foto_url?: string | null;
  avatar_url?: string | null;
  name?: string | null;
  userId?: string;
}

export function useUnifiedAvatar({
  foto_siswa,
  foto_url,
  avatar_url,
  name,
  userId
}: UseUnifiedAvatarProps) {
  const photoStatus = useMemo(() => {
    return AvatarDataService.resolvePhotoUrl(
      { foto_siswa, foto_url, avatar_url },
      userId
    );
  }, [foto_siswa, foto_url, avatar_url, userId]);

  const fallbackText = useMemo(() => {
    return AvatarDataService.generateFallbackText(name);
  }, [name]);

  const verificationStatus = useMemo(() => {
    return AvatarDataService.getVerificationStatus(photoStatus.source);
  }, [photoStatus.source]);

  return {
    photoUrl: photoStatus.photoUrl,
    hasPhoto: photoStatus.hasPhoto,
    source: photoStatus.source,
    fallbackText,
    verificationStatus,
    clearCache: () => AvatarDataService.clearCache(userId)
  };
}