/**
 * Enhanced utility functions for handling authentication errors consistently across the app
 */

export const isAuthError = (error: Error | any): boolean => {
  const message = error?.message || error?.error_description || '';
  return (
    message.includes('JWT') ||
    message.includes('not authenticated') ||
    message.includes('row-level security') ||
    message.includes('permission denied') ||
    message.includes('invalid JWT') ||
    message.includes('token expired') ||
    message.includes('Invalid login credentials') ||
    message.includes('email not confirmed') ||
    error?.status === 401 ||
    error?.status === 403
  );
};

export const getAuthErrorMessage = (error: Error | any): string => {
  if (isAuthError(error)) {
    const message = error?.message || error?.error_description || '';
    
    if (message.includes('Invalid login credentials')) {
      return "Invalid email or password. Please check your credentials.";
    }
    if (message.includes('email not confirmed')) {
      return "Please check your email and click the confirmation link.";
    }
    if (message.includes('token expired')) {
      return "Your session has expired. Please log in again.";
    }
    
    return "Please log in to access this data";
  }
  
  return error?.message || error?.error_description || "An unexpected error occurred";
};

export const shouldRetryQuery = (error: Error | any): boolean => {
  // Don't retry authentication errors or permanent failures
  return !isAuthError(error) && error?.status !== 404;
};

export const getErrorTitle = (error: Error | any): string => {
  if (isAuthError(error)) {
    return "Authentication Required";
  }
  
  if (error?.status === 404) {
    return "Not Found";
  }
  
  if (error?.status >= 500) {
    return "Server Error";
  }
  
  return "Error";
};

export const handleServiceError = (error: any, context: string) => {
  console.error(`${context} error:`, error);
  
  if (isAuthError(error)) {
    throw new Error(getAuthErrorMessage(error));
  }
  
  if (error?.code === 'PGRST116') {
    throw new Error('Data not found');
  }
  
  throw new Error(error?.message || `Failed to ${context.toLowerCase()}`);
};