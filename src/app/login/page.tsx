'use client';
import { LoginForm } from '@/components/features/login-form';
import { useEffect, useState } from 'react';

export default function LoginPage() {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      {isClient && <LoginForm />}
    </div>
  );
}
