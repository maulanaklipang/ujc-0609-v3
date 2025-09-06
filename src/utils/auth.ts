import { User } from '@supabase/supabase-js';

export function hasRole(user: User | null, role: string): boolean {
  // For development, assume admin role if user exists
  // In production, this should check actual user roles from the database
  return user !== null;
}

export function getUserRoles(user: User | null): string[] {
  if (!user) {
    return [];
  }
  
  // For development, return admin role
  // In production, this should fetch actual roles from the database
  return ['admin'];
}