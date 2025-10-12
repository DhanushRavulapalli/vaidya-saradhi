
'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useUser } from '@/firebase';
import { Loader2, KeyRound, Phone, ShieldCheck } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { RecaptchaVerifier, signInWithPhoneNumber, ConfirmationResult } from 'firebase/auth';

const phoneFormSchema = z.object({
  phone: z.string().min(10, 'Please enter a valid 10-digit phone number.').max(10, 'Please enter a valid 10-digit phone number.'),
});

const otpFormSchema = z.object({
  otp: z.string().min(6, 'OTP must be 6 digits.').max(6, 'OTP must be 6 digits.'),
});


export default function LoginPage() {
  const router = useRouter();
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const [isLoading, setIsLoading] = useState(false);
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const { toast } = useToast();

  const phoneForm = useForm<{phone: string}>({
    resolver: zodResolver(phoneFormSchema),
    defaultValues: {
      phone: '8008992170',
    },
  });

  const otpForm = useForm<{otp: string}>({
    resolver: zodResolver(otpFormSchema),
    defaultValues: {
      otp: '',
    },
  });


  useEffect(() => {
    if (!isUserLoading && user) {
      router.push('/home');
    }
  }, [user, isUserLoading, router]);

  // Set up reCAPTCHA verifier
  useEffect(() => {
    if (auth && !window.recaptchaVerifier) {
      window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        'size': 'invisible',
        'callback': (response: any) => {
          // reCAPTCHA solved, allow signInWithPhoneNumber.
        }
      });
    }
  }, [auth]);


  const onRequestOtp = async (data: {phone: string}) => {
    if (!auth) {
        toast({
            title: 'Authentication service not ready',
            description: 'Please wait a moment and try again.',
            variant: 'destructive',
        });
        return;
    }

    setIsLoading(true);
    try {
        const fullPhoneNumber = `+91${data.phone}`;
        const appVerifier = window.recaptchaVerifier;
        const confirmation = await signInWithPhoneNumber(auth, fullPhoneNumber, appVerifier);
        setConfirmationResult(confirmation);
        toast({
            title: 'OTP Sent',
            description: 'A verification code has been sent to your phone number.',
        });
    } catch (error: any) {
        console.error("OTP send failed:", error);
        if (error.code === 'auth/operation-not-allowed') {
          toast({
              title: 'Authentication Method Not Enabled',
              description: "Phone number sign-in is not enabled for this project. Please enable it in your Firebase console under Authentication > Sign-in method.",
              variant: 'destructive',
              duration: 9000,
          });
        } else {
           toast({
              title: 'OTP Send Failed',
              description: error.message || 'Could not send verification code. Please try again.',
              variant: 'destructive',
          });
        }
        // Reset reCAPTCHA to allow retries
        if(window.recaptchaVerifier) {
            // @ts-ignore
            window.recaptchaVerifier.render().then((widgetId) => {
                // @ts-ignore
                if(window.grecaptcha) {
                  window.grecaptcha.reset(widgetId);
                }
            });
        }
    } finally {
        setIsLoading(false);
    }
  };
  
  const onVerifyOtp = async (data: {otp: string}) => {
    if (!confirmationResult) {
        toast({
            title: 'Verification Failed',
            description: 'Please request an OTP first.',
            variant: 'destructive',
        });
        return;
    }
    setIsLoading(true);
    try {
        await confirmationResult.confirm(data.otp);
        // User is signed in. The onAuthStateChanged listener will handle the redirect.
        toast({
          title: 'Success!',
          description: 'You have been successfully signed in.',
        });
    } catch (error: any) {
        console.error("OTP verification failed:", error);
        toast({
            title: 'Verification Failed',
            description: error.message || 'The OTP is incorrect. Please try again.',
            variant: 'destructive',
        });
    } finally {
        setIsLoading(false);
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
          <CardDescription>Sign in or create an account</CardDescription>
        </CardHeader>
        <CardContent>
          {!confirmationResult ? (
            <Form {...phoneForm}>
              <form onSubmit={phoneForm.handleSubmit(onRequestOtp)} className="space-y-4">
                <FormField
                  control={phoneForm.control}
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
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ShieldCheck />}
                  Send OTP
                </Button>
              </form>
            </Form>
          ) : (
             <Form {...otpForm}>
              <form onSubmit={otpForm.handleSubmit(onVerifyOtp)} className="space-y-4">
                <FormField
                  control={otpForm.control}
                  name="otp"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Verification Code</FormLabel>
                      <FormControl>
                          <div className="relative">
                              <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                              <Input placeholder="123456" {...field} className="pl-10" />
                          </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className='flex gap-2'>
                    <Button variant="outline" className="w-full" onClick={() => setConfirmationResult(null)}>
                        Change Number
                    </Button>
                    <Button type="submit" className="w-full" disabled={isLoading}>
                        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Verify OTP
                    </Button>
                </div>
              </form>
            </Form>
          )}
        </CardContent>
        <CardFooter className="flex justify-center text-xs">
            <p>Enter your phone number to sign in or sign up.</p>
        </CardFooter>
      </Card>
      <div id="recaptcha-container"></div>
    </div>
  );
}

// @ts-ignore
declare global {
  interface Window {
    recaptchaVerifier: RecaptchaVerifier;
    grecaptcha: any;
  }
}


