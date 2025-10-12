
'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useUser } from '@/firebase';
import { initiateAnonymousSignIn } from '@/firebase/non-blocking-login';
import { Loader2 } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const auth = useAuth();
  const { user, isUserLoading } = useUser();

  useEffect(() => {
    // If a user object exists, they are logged in. Redirect to home.
    if (user) {
      router.push('/home');
    } 
    // If there's no user and we are done loading, it means we need to sign them in.
    else if (!isUserLoading) {
      if (auth) {
        initiateAnonymousSignIn(auth);
      }
    }
  }, [user, isUserLoading, auth, router]);

  // While checking auth state or after initiating sign-in, show a loading spinner.
  return (
    <div
      className="relative flex flex-col items-center justify-center min-h-screen bg-cover bg-center text-white"
      style={{
        backgroundImage:
          "url('https://images.pexels.com/photos/1081899/pexels-photo-1081899.jpeg')",
      }}
    >
      <div className="absolute inset-0 bg-black/60" />
      <div className="relative z-10 flex flex-col items-center gap-4">
        <Loader2 className="h-12 w-12 animate-spin" />
        <p className="text-lg">Signing you in securely...</p>
      </div>
    </div>
  );
}
