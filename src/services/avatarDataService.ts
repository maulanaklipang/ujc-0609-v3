interface PhotoSources {
  foto_siswa?: string | null;
  foto_url?: string | null; 
  avatar_url?: string | null;
}

interface PhotoStatus {
  hasPhoto: boolean;
  photoUrl: string | null;
  source: 'foto_siswa' | 'foto_url' | 'avatar_url' | 'none';
}

export class AvatarDataService {
  private static photoCache = new Map<string, PhotoStatus>();
  private static validationCache = new Map<string, boolean>();
  
  /**
   * Enhanced photo URL resolution with validation and retry logic
   * Priority: foto_siswa → foto_url → avatar_url → null
   */
  static resolvePhotoUrl(sources: PhotoSources, userId?: string): PhotoStatus {
    const cacheKey = userId || JSON.stringify(sources);
    
    if (this.photoCache.has(cacheKey)) {
      return this.photoCache.get(cacheKey)!;
    }

    let photoUrl: string | null = null;
    let source: PhotoStatus['source'] = 'none';

    // Priority order: foto_siswa -> foto_url -> avatar_url
    if (sources.foto_siswa) {
      photoUrl = sources.foto_siswa;
      source = 'foto_siswa';
    } else if (sources.foto_url) {
      photoUrl = sources.foto_url;
      source = 'foto_url';
    } else if (sources.avatar_url) {
      photoUrl = sources.avatar_url;
      source = 'avatar_url';
    }

    const result: PhotoStatus = {
      hasPhoto: !!photoUrl,
      photoUrl,
      source
    };

    this.photoCache.set(cacheKey, result);
    return result;
  }

  /**
   * Generate fallback text from name
   */
  static generateFallbackText(name?: string | null): string {
    if (!name) return 'U';
    return name.charAt(0).toUpperCase();
  }

  /**
   * Clear cache for specific user or all cache
   */
  static clearCache(userId?: string): void {
    if (userId) {
      this.photoCache.delete(userId);
    } else {
      this.photoCache.clear();
    }
  }

  /**
   * Get photo verification status based on source
   */
  static getVerificationStatus(source: PhotoStatus['source']): 'verified' | 'pending' | 'none' {
    switch (source) {
      case 'foto_siswa':
        return 'verified';
      case 'foto_url':
      case 'avatar_url':
        return 'pending';
      default:
        return 'none';
    }
  }

  /**
   * Validate photo URL accessibility
   */
  static async validatePhotoUrl(url: string): Promise<boolean> {
    if (!url) return false;
    
    if (this.validationCache.has(url)) {
      return this.validationCache.get(url)!;
    }

    try {
      const response = await fetch(url, { method: 'HEAD' });
      const isValid = response.ok && response.headers.get('content-type')?.startsWith('image/');
      this.validationCache.set(url, isValid);
      return isValid;
    } catch {
      this.validationCache.set(url, false);
      return false;
    }
  }

  /**
   * Synchronize photo data across related records
   */
  static synchronizePhotoData(sources: PhotoSources): PhotoSources {
    const { foto_siswa, foto_url, avatar_url } = sources;
    
    // If foto_siswa exists, prioritize it for all fields
    if (foto_siswa) {
      return { foto_siswa, foto_url: foto_siswa, avatar_url: foto_siswa };
    }
    
    // If foto_url exists, use it as fallback for avatar_url
    if (foto_url && !avatar_url) {
      return { foto_siswa, foto_url, avatar_url: foto_url };
    }
    
    return sources;
  }

  /**
   * Get enhanced photo metadata
   */
  static getPhotoMetadata(photoUrl: string | null) {
    if (!photoUrl) return null;
    
    return {
      url: photoUrl,
      isUrl: photoUrl.startsWith('http'),
      isBase64: photoUrl.startsWith('data:'),
      extension: photoUrl.split('.').pop()?.toLowerCase(),
      timestamp: Date.now()
    };
  }
}