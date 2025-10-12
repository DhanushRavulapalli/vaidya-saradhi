
'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useUser } from '@/firebase';
import { initiateEmailSignIn } from '@/firebase/non-blocking-login';
import { Loader2, KeyRound, Phone } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';

const formSchema = z.object({
  phone: z.string().min(10, 'Please enter a valid phone number.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

type FormValues = z.infer<typeof formSchema>;

export default function LoginPage() {
  const router = useRouter();
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const [isSigningIn, setIsSigningIn] = useState(false);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      phone: '8008992170',
      password: 'dhanush',
    },
  });

  useEffect(() => {
    if (!isUserLoading && user) {
      router.push('/home');
    }
  }, [user, isUserLoading, router]);

  const onSubmit = async (data: FormValues) => {
    if (!auth) {
        toast({
            title: 'Authentication service not ready',
            description: 'Please wait a moment and try again.',
            variant: 'destructive',
        });
        return;
    }

    setIsSigningIn(true);
    try {
        // Note: In a real app, you'd use proper phone auth or lookup email from phone.
        // For this demo, we'll create a synthetic email to work with email/password auth.
        const syntheticEmail = `${data.phone}@phone.local`;
        await initiateEmailSignIn(auth, syntheticEmail, data.password);
        // The onAuthStateChanged listener will handle the redirect.
    } catch (error: any) {
        console.error("Sign-in failed:", error);
        toast({
            title: 'Sign-in Failed',
            description: error.message || 'Please check your credentials and try again.',
            variant: 'destructive',
        });
        setIsSigningIn(false);
    }
  };
  
  if (isUserLoading || user) {
      return (
          <div className="relative flex flex-col items-center justify-center min-h-screen bg-cover bg-center text-white"
               style={{backgroundImage: "url('https://images.pexels.com/photos/1081899/pexels-photo-1081899.jpeg')"}}>
              <div className="absolute inset-0 bg-black/60" />
              <div className="relative z-10 flex flex-col items-center gap-4">
                  <Loader2 className="h-12 w-12 animate-spin" />
                  <p className="text-lg">Loading...</p>
              </div>
          </div>
      );
  }

  return (
    <div
      className="relative flex flex-col items-center justify-center min-h-screen bg-cover bg-center text-white p-4"
      style={{
        backgroundImage:
          "url('https://images.pexels.com/photos/1081899/pexels-photo-1081899.jpeg')",
      }}
    >
      <div className="absolute inset-0 bg-black/60" />
      <Card className="w-full max-w-sm z-10">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Vaidhya Saradhi</CardTitle>
          <CardDescription>Sign in to access your health assistant</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone Number</FormLabel>
                    <FormControl>
                        <div className="relative">
                            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input placeholder="9876543210" {...field} className="pl-10" />
                        </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                        <div className="relative">
                            <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input type="password" placeholder="••••••••" {...field} className="pl-10" />
                        </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={isSigningIn}>
                {isSigningIn && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Sign In
              </Button>
            </form>
          </Form>
        </CardContent>
        <CardFooter className="flex justify-center text-xs">
            <p>Don't have an account? <a href="#" className="text-primary hover:underline">Sign up</a></p>
        </CardFooter>
      </Card>
    </div>
  );
}

