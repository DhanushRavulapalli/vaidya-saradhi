'use client';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function LoginForm() {
    const router = useRouter();
    const { toast } = useToast();
    const [userId, setUserId] = useState('');
    const [password, setPassword] = useState('');

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (userId === 'sarvajeeth' && password === 'dhanush') {
            router.push('/home');
        } else {
            toast({
                variant: 'destructive',
                title: 'Login Failed',
                description: 'Invalid user ID or password. Please try again.',
            });
        }
    }

    return (
        <Card className="w-full max-w-sm bg-black/50 border-gray-500">
            <CardHeader className="text-center">
                <CardTitle className="text-2xl text-white">Vaidhya Saradhi</CardTitle>
                <CardDescription className="text-yellow-300">Welcome! Please login to continue.</CardDescription>
            </CardHeader>
            <form onSubmit={handleLogin}>
                <CardContent>
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="userid" className="text-white">User ID</Label>
                            <Input 
                                id="userid" 
                                placeholder="Enter your User ID" 
                                value={userId}
                                onChange={(e) => setUserId(e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password" className="text-white">Password</Label>
                            <Input 
                                id="password" 
                                type="password" 
                                placeholder="Enter your password" 
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                    </div>
                </CardContent>
                <CardFooter>
                    <Button type="submit" className="w-full">Login</Button>
                </CardFooter>
            </form>
        </Card>
    );
}
