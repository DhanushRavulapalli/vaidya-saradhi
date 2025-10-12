'use client';
import { LoginForm } from '@/components/features/login-form';
import { useEffect, useState } from 'react';

export default function LoginPage() {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  return (
    <div
      className="relative flex items-center justify-center min-h-screen bg-cover bg-center"
      style={{
        backgroundImage:
          "url('https://images.pexels.com/photos/1081899/pexels-photo-1081899.jpeg')",
      }}
    >
      <div className="absolute inset-0 bg-black/50" />
      <div className="relative z-10">
        {isClient && <LoginForm />}
      </div>
    </div>
  );
}
