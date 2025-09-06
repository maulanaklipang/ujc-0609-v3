import { supabase } from '@/integrations/supabase/client';

interface SecurityEvent {
  event_type: string;
  event_details: Record<string, any>;
}

interface PasswordStrength {
  score: number;
  strength: 'Weak' | 'Fair' | 'Good' | 'Strong' | 'Very Strong';
  color: string;
  label: string;
  feedback: string[];
}

interface PasswordValidation {
  isValid: boolean;
  errors: string[];
}

export class SecurityService {
  // Email validation
  static validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Input sanitization
  static sanitizeInput(input: string): string {
    return input
      .trim()
      .replace(/[<>]/g, '') // Remove potential XSS characters
      .substring(0, 255); // Limit length
  }

  // Password strength checker
  static checkPasswordStrength(password: string): PasswordStrength {
    let score = 0;
    const feedback: string[] = [];
    
    // Length check
    if (password.length >= 8) {
      score += 1;
    } else {
      feedback.push('Use at least 8 characters');
    }
    
    if (password.length >= 12) {
      score += 1;
    } else if (password.length >= 8) {
      feedback.push('Use 12+ characters for better security');
    }
    
    // Complexity checks
    if (/[a-z]/.test(password)) {
      score += 1;
    } else {
      feedback.push('Add lowercase letters');
    }
    
    if (/[A-Z]/.test(password)) {
      score += 1;
    } else {
      feedback.push('Add uppercase letters');
    }
    
    if (/[0-9]/.test(password)) {
      score += 1;
    } else {
      feedback.push('Add numbers');
    }
    
    if (/[^A-Za-z0-9]/.test(password)) {
      score += 1;
    } else {
      feedback.push('Add special characters');
    }
    
    const strengthData = {
      0: { strength: 'Weak', color: 'text-red-500', label: 'Very Weak' },
      1: { strength: 'Weak', color: 'text-red-500', label: 'Weak' },
      2: { strength: 'Fair', color: 'text-orange-500', label: 'Fair' },
      3: { strength: 'Good', color: 'text-yellow-500', label: 'Good' },
      4: { strength: 'Strong', color: 'text-green-500', label: 'Strong' },
      5: { strength: 'Very Strong', color: 'text-green-600', label: 'Very Strong' },
      6: { strength: 'Very Strong', color: 'text-green-600', label: 'Excellent' }
    } as const;
    
    const strengthInfo = strengthData[Math.min(score, 6) as keyof typeof strengthData];
    
    return {
      score,
      strength: strengthInfo.strength as 'Weak' | 'Fair' | 'Good' | 'Strong' | 'Very Strong',
      color: strengthInfo.color,
      label: strengthInfo.label,
      feedback
    };
  }

  // Password validation
  static validatePassword(password: string): PasswordValidation {
    const errors: string[] = [];
    
    if (password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    }
    
    if (!/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }
    
    if (!/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }
    
    if (!/[0-9]/.test(password)) {
      errors.push('Password must contain at least one number');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  // Common password check
  static isCommonPassword(password: string): boolean {
    const commonPasswords = [
      'password', '123456', '123456789', 'qwerty', 'abc123',
      'password123', 'admin', '12345678', '1234567890'
    ];
    
    return commonPasswords.includes(password.toLowerCase());
  }

  // Security event logging (simplified for now)
  static async logSecurityEvent(event: SecurityEvent): Promise<void> {
    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      
      // For now, just log to console since security_logs table may not exist yet
      console.log('Security Event:', {
        user_id: user?.id || null,
        event_type: event.event_type,
        event_details: event.event_details,
        timestamp: new Date().toISOString()
      });
      
      // TODO: Implement actual database logging once security_logs table is created
    } catch (error) {
      console.error('Error logging security event:', error);
    }
  }

  // Failed login logging
  static async logFailedLogin(email: string, reason: string): Promise<void> {
    await this.logSecurityEvent({
      event_type: 'failed_login',
      event_details: {
        email,
        reason,
        timestamp: new Date().toISOString()
      }
    });
  }
}