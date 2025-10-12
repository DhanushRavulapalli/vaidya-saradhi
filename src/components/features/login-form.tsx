'use client';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";

export function LoginForm() {
    const router = useRouter();

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        // For now, just redirect to the home page
        router.push('/home');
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
                            <Input id="userid" placeholder="Enter your User ID" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password" className="text-white">Password</Label>
                            <Input id="password" type="password" placeholder="Enter your password" />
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
