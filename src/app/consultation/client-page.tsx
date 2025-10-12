
'use client';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Stethoscope, Video, Phone, MessageSquare, Loader2 } from "lucide-react";
import Link from "next/link";
import { MainLayout } from '@/components/layout/main-layout';
import { useTranslation } from "react-i18next";
import { useState } from "react";
import { sendDoctorSummaryEmail } from "@/ai/flows/send-email";
import { useToast } from "@/hooks/use-toast";
import type { SendDoctorSummaryEmailInput } from "@/ai/schemas/send-email-schema";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useActivity } from "@/context/activity-context";


export function ConsultationClientPage() {
    const { t } = useTranslation();
    const [isLoading, setIsLoading] = useState(false);
    const [selectedVillage, setSelectedVillage] = useState('a');
    const { toast } = useToast();
    const { primaryDisease } = useActivity();

    const caseSummary = primaryDisease 
        ? `Patient's preliminary AI diagnosis suggests: ${primaryDisease}. Please review the case for further details.`
        : t('Please get an AI analysis on the home page first.');


    // Replace with the actual doctor's WhatsApp number
    const doctorWhatsAppNumber = "7287979868";
    const whatsappLink = `https://wa.me/${doctorWhatsAppNumber}`;
    
    const doctorPhoneNumber = selectedVillage === 'a' ? "7287979868" : "8008992170";
    const voiceCallLink = `tel:${doctorPhoneNumber}`;

    const handleSubmit = async () => {
        if (!primaryDisease) {
            toast({
                title: "No Summary Available",
                description: "Please get an AI analysis on the home page first.",
                variant: "destructive",
            });
            return;
        }
        setIsLoading(true);
        try {
            const input: SendDoctorSummaryEmailInput = { summary: caseSummary, notes: '' };
            await sendDoctorSummaryEmail(input);
            toast({
                title: "Report Submitted",
                description: "The case summary has been sent to the doctor.",
            });
        } catch (error) {
            console.error("Failed to send email:", error);
            toast({
                title: "Submission Failed",
                description: "Something went wrong. Please try again.",
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <MainLayout>
            <div className="grid gap-6 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Stethoscope />
                            {t('Request Telemedicine Session')}
                        </CardTitle>
                        <CardDescription>
                            {t('Request Telemedicine Session Description')}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="village-select">Select Village</Label>
                            <Select onValueChange={setSelectedVillage} defaultValue={selectedVillage}>
                                <SelectTrigger id="village-select">
                                    <SelectValue placeholder="Select a village" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="a">Village A</SelectItem>
                                    <SelectItem value="b">Village B</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label>{t('AI-Generated Case Summary')}</Label>
                            <div className="mt-2 rounded-lg border bg-secondary p-3 text-sm text-secondary-foreground">
                                {t(caseSummary)}
                            </div>
                        </div>
                    </CardContent>
                    <CardFooter>
                        <Button className="w-full" onClick={handleSubmit} disabled={isLoading || !primaryDisease}>
                            {isLoading ? <Loader2 className="animate-spin" /> : <Stethoscope />}
                            {t('Submit to Doctor')}
                        </Button>
                    </CardFooter>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>{t('Start Your Consultation')}</CardTitle>
                        <CardDescription>{t('Start Your Consultation Description')}</CardDescription>
                    </CardHeader>
                    <CardContent className="grid gap-4">
                        <Link href={whatsappLink} target="_blank" rel="noopener noreferrer">
                            <Button variant="outline" size="lg" className="w-full justify-start h-16">
                                <Video className="mr-4 text-primary" />
                                <div className="text-left">
                                    <p className="font-semibold">{t('Video Call')}</p>
                                    <p className="text-xs text-muted-foreground">{t('Video Call Description')}</p>
                                </div>
                            </Button>
                        </Link>
                        <Link href={voiceCallLink}>
                            <Button variant="outline" size="lg" className="w-full justify-start h-16">
                                <Phone className="mr-4 text-primary" />
                                <div className="text-left">
                                    <p className="font-semibold">{t('Voice Call')}</p>
                                    <p className="text-xs text-muted-foreground">{t('Voice Call Description')}</p>
                                </div>
                            </Button>
                        </Link>
                        <Link href={whatsappLink} target="_blank" rel="noopener noreferrer">
                            <Button variant="outline" size="lg" className="w-full justify-start h-16">
                                <MessageSquare className="mr-4 text-primary" />
                                <div className="text-left">
                                    <p className="font-semibold">{t('Chat with Doctor')}</p>
                                    <p className="text-xs text-muted-foreground">{t('Chat with Doctor Description')}</p>
                                </div>
                            </Button>
                        </Link>
                    </CardContent>
                </Card>
            </div>
        </MainLayout>
    );
}
