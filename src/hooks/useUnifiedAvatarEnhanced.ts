import { useMemo, useCallback, useState, useEffect } from 'react';
import { AvatarDataService } from '@/services/avatarDataService';

interface UseUnifiedAvatarEnhancedProps {
  foto_siswa?: string | null;
  foto_url?: string | null;
  avatar_url?: string | null;
  name?: string | null;
  userId?: string;
  enableValidation?: boolean;
  enableSync?: boolean;
}

export function useUnifiedAvatarEnhanced({
  foto_siswa,
  foto_url,
  avatar_url,
  name,
  userId,
  enableValidation = false,
  enableSync = false
}: UseUnifiedAvatarEnhancedProps) {
  const [validationState, setValidationState] = useState<{
    isValidating: boolean;
    isValid: boolean | null;
  }>({ isValidating: false, isValid: null });

  // Synchronize photo data if enabled
  const syncedSources = useMemo(() => {
    const sources = { foto_siswa, foto_url, avatar_url };
    return enableSync ? AvatarDataService.synchronizePhotoData(sources) : sources;
  }, [foto_siswa, foto_url, avatar_url, enableSync]);

  const photoStatus = useMemo(() => {
    return AvatarDataService.resolvePhotoUrl(syncedSources, userId);
  }, [syncedSources, userId]);

  const fallbackText = useMemo(() => {
    return AvatarDataService.generateFallbackText(name);
  }, [name]);

  const verificationStatus = useMemo(() => {
    return AvatarDataService.getVerificationStatus(photoStatus.source);
  }, [photoStatus.source]);

  const photoMetadata = useMemo(() => {
    return AvatarDataService.getPhotoMetadata(photoStatus.photoUrl);
  }, [photoStatus.photoUrl]);

  // Validate photo URL if enabled
  useEffect(() => {
    if (enableValidation && photoStatus.photoUrl) {
      setValidationState({ isValidating: true, isValid: null });
      
      AvatarDataService.validatePhotoUrl(photoStatus.photoUrl)
        .then((isValid) => {
          setValidationState({ isValidating: false, isValid });
        })
        .catch(() => {
          setValidationState({ isValidating: false, isValid: false });
        });
    }
  }, [photoStatus.photoUrl, enableValidation]);

  const clearCache = useCallback(() => {
    AvatarDataService.clearCache(userId);
  }, [userId]);

  const refreshValidation = useCallback(async () => {
    if (photoStatus.photoUrl) {
      setValidationState({ isValidating: true, isValid: null });
      try {
        const isValid = await AvatarDataService.validatePhotoUrl(photoStatus.photoUrl);
        setValidationState({ isValidating: false, isValid });
        return isValid;
      } catch {
        setValidationState({ isValidating: false, isValid: false });
        return false;
      }
    }
    return false;
  }, [photoStatus.photoUrl]);

  return {
    // Core avatar data
    photoUrl: photoStatus.photoUrl,
    hasPhoto: photoStatus.hasPhoto,
    source: photoStatus.source,
    fallbackText,
    verificationStatus,
    
    // Enhanced features
    photoMetadata,
    syncedSources,
    validationState,
    
    // Actions
    clearCache,
    refreshValidation,
    
    // Computed values
    isLoading: validationState.isValidating,
    isPhotoValid: validationState.isValid !== false,
    displayPhotoUrl: validationState.isValid === false ? null : photoStatus.photoUrl
  };
}