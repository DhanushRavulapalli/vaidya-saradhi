
'use client';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Stethoscope, Video, Phone, MessageSquare } from "lucide-react";
import Link from "next/link";
import { MainLayout } from '@/components/layout/main-layout';


const mockSummary = "Patient reported symptoms of persistent cough and mild fever for 3 days. Preliminary AI analysis suggests a Common Cold with 85% confidence. No visual abnormalities were reported. Patient has no known allergies or prior serious conditions.";

export default function ConsultationPage() {
    // Replace with the actual doctor's WhatsApp number
    const doctorWhatsAppNumber = "7287979868";
    const whatsappLink = `https://wa.me/${doctorWhatsAppNumber}`;
    const voiceCallLink = `tel:${doctorWhatsAppNumber}`;

    return (
        <MainLayout>
            <div className="grid gap-6 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Stethoscope />
                            Request Telemedicine Session
                        </CardTitle>
                        <CardDescription>
                            Your case summary will be sent to an available doctor. Add any extra notes below.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <Label>AI-Generated Case Summary</Label>
                            <div className="mt-2 rounded-lg border bg-secondary p-3 text-sm text-secondary-foreground">
                                {mockSummary}
                            </div>
                        </div>
                        <div>
                            <Label htmlFor="notes">Additional Notes (Optional)</Label>
                            <Textarea id="notes" placeholder="e.g., I also have a headache..." className="mt-2" />
                        </div>
                    </CardContent>
                    <CardFooter>
                        <Button className="w-full">Submit to Doctor</Button>
                    </CardFooter>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Start Your Consultation</CardTitle>
                        <CardDescription>Once a doctor is available, you can start the call.</CardDescription>
                    </CardHeader>
                    <CardContent className="grid gap-4">
                        <Link href={whatsappLink} target="_blank" rel="noopener noreferrer">
                            <Button variant="outline" size="lg" className="w-full justify-start h-16">
                                <Video className="mr-4 text-primary" />
                                <div className="text-left">
                                    <p className="font-semibold">Video Call</p>
                                    <p className="text-xs text-muted-foreground">Best for visual diagnosis</p>
                                </div>
                            </Button>
                        </Link>
                        <Link href={voiceCallLink}>
                            <Button variant="outline" size="lg" className="w-full justify-start h-16">
                                <Phone className="mr-4 text-primary" />
                                <div className="text-left">
                                    <p className="font-semibold">Voice Call</p>
                                    <p className="text-xs text-muted-foreground">Works on low bandwidth</p>
                                </div>
                            </Button>
                        </Link>
                        <Link href={whatsappLink} target="_blank" rel="noopener noreferrer">
                            <Button variant="outline" size="lg" className="w-full justify-start h-16">
                                <MessageSquare className="mr-4 text-primary" />
                                <div className="text-left">
                                    <p className="font-semibold">Chat with Doctor</p>
                                    <p className="text-xs text-muted-foreground">For non-urgent queries</p>
                                </div>
                            </Button>
                        </Link>
                    </CardContent>
                </Card>
            </div>
        </MainLayout>
    );
}
