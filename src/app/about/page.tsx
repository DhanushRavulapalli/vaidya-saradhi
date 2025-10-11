import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MainLayout } from "@/components/layout/main-layout";

export default function AboutPage() {
    return (
        <MainLayout>
            <div className="grid gap-8 md:grid-cols-2">
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Our Mission</CardTitle>
                        </CardHeader>
                        <CardContent className="text-muted-foreground space-y-4">
                            <p>To bridge the healthcare gap in rural and underserved communities by providing accessible, affordable, and intelligent telemedicine services.</p>
                            <p>We leverage AI to offer preliminary diagnoses, connect patients with doctors, and empower individuals with control over their health, regardless of their location, literacy, or income.</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle>Our Partners</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-wrap gap-4">
                            <div className="p-4 bg-secondary rounded-lg font-semibold">Rural Health NGO</div>
                            <div className="p-4 bg-secondary rounded-lg font-semibold">Govt. Primary Health Centre</div>
                            <div className="p-4 bg-secondary rounded-lg font-semibold">MicroFinance Inc.</div>
                        </CardContent>
                    </Card>
                </div>
                <Card>
                    <CardHeader>
                        <CardTitle>Contact Us or Provide Feedback</CardTitle>
                        <CardDescription>We'd love to hear from you!</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">Name</Label>
                                <Input id="name" placeholder="Your Name" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="email">Email</Label>
                                <Input id="email" type="email" placeholder="your@email.com" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="message">Message</Label>
                                <Textarea id="message" placeholder="Your feedback or question..." />
                            </div>
                            <Button className="w-full">Send Message</Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </MainLayout>
    );
}
