/**
 * Enhanced authentication cleanup utility
 */

export const cleanupAuthState = () => {
  // Clear any local storage that might contain stale auth data
  try {
    // Remove specific Supabase auth keys
    const keysToRemove = [
      'sb-fxbeuezrppwvwxplnndk-auth-token',
      'supabase.auth.token',
      'sb-auth-token'
    ];
    
    keysToRemove.forEach(key => {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
    });

    // Remove all Supabase auth keys from localStorage
    Object.keys(localStorage).forEach((key) => {
      if (key.startsWith('supabase.auth.') || key.includes('sb-')) {
        localStorage.removeItem(key);
      }
    });

    // Remove from sessionStorage if in use
    try {
      Object.keys(sessionStorage || {}).forEach((key) => {
        if (key.startsWith('supabase.auth.') || key.includes('sb-')) {
          sessionStorage.removeItem(key);
        }
      });
    } catch {
      // Ignore if sessionStorage not accessible
    }
    
    // Clear any cached query data
    if (typeof window !== 'undefined' && (window as any).queryClient) {
      (window as any).queryClient.clear();
    }
    
    console.log('Auth state cleanup completed');
  } catch (error) {
    console.error('Error during auth cleanup:', error);
  }
};

export const isAuthStateStale = (): boolean => {
  try {
    const tokenKey = 'sb-fxbeuezrppwvwxplnndk-auth-token';
    const token = localStorage.getItem(tokenKey);
    
    if (!token) return true;
    
    const tokenData = JSON.parse(token);
    const expiresAt = tokenData?.expires_at;
    
    if (!expiresAt) return true;
    
    return Date.now() / 1000 >= expiresAt;
  } catch {
    return true;
  }
};
