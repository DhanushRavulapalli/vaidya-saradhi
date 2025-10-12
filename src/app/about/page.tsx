
'use client';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "react-i18next";
import { AppHeader } from "@/components/layout/header";
import { MainLayout } from "@/components/layout/main-layout";

export default function AboutPage() {
    const { t } = useTranslation();
    return (
        <>
            <AppHeader />
            <MainLayout>
                <div className="grid gap-8 md:grid-cols-1">
                    <Card>
                        <CardHeader>
                            <CardTitle>{t('Our Mission')}</CardTitle>
                        </CardHeader>
                        <CardContent className="text-muted-foreground space-y-4">
                            <p>{t('Mission Statement 1')}</p>
                            <p>{t('Mission Statement 2')}</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle>{t('Contact Us')}</CardTitle>
                            <CardDescription>{t('Contact Us Description')}</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="name">{t('Name')}</Label>
                                    <Input id="name" placeholder={t('Your Name')} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="email">{t('Email')}</Label>
                                    <Input id="email" type="email" placeholder={t('Your Email')} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="message">{t('Message')}</Label>
                                    <Textarea id="message" placeholder={t('Your Message')} />
                                </div>
                                <Button className="w-full">{t('Send Message')}</Button>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </MainLayout>
        </>
    );
}
