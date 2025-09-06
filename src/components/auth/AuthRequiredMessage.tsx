import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Shield, LogIn } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface AuthRequiredMessageProps {
  message?: string;
  showLoginButton?: boolean;
}

export function AuthRequiredMessage({ 
  message = "Authentication required to access this page", 
  showLoginButton = true 
}: AuthRequiredMessageProps) {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-muted/20 to-accent/30 p-4">
      <Card className="w-full max-w-md border-0 shadow-modern-lg glass">
        <CardHeader className="text-center pb-4">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-gradient-primary rounded-2xl flex items-center justify-center">
              <Shield className="w-8 h-8 text-white" />
            </div>
          </div>
          <CardTitle className="text-xl font-bold text-foreground">
            Authentication Required
          </CardTitle>
        </CardHeader>
        
        <CardContent className="text-center space-y-4">
          <p className="text-muted-foreground">
            {message}
          </p>
          
          {showLoginButton && (
            <Button
              onClick={() => navigate('/auth')}
              className="w-full"
              size="lg"
            >
              <LogIn className="w-4 h-4 mr-2" />
              Go to Login
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}