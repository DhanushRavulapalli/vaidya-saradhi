'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import placeholderImages from '@/lib/placeholder-images.json';
import { useActivity } from "@/context/activity-context";
import { Button } from "@/components/ui/button";
import { Printer, Loader2 } from "lucide-react";
import { MainLayout } from "@/components/layout/main-layout";
import { useTranslation } from "react-i18next";
import { useCollection, useFirebase, useMemoFirebase } from "@/firebase";
import { collection, query, where } from "firebase/firestore";

export default function RecordsPage() {
    const { t } = useTranslation();
    const { aiDiagnoses } = useActivity();
    const getImage = (id: string | null) => placeholderImages.placeholderImages.find(img => img.id === id);

    const { firestore, user } = useFirebase();
    const { currentDiagnosticId } = useActivity();

    const testReportsQuery = useMemoFirebase(() => {
        if (!firestore || !user?.uid || !currentDiagnosticId) return null;
        return query(
            collection(firestore, `users/${user.uid}/testReports`),
            where('diagId', '==', currentDiagnosticId)
        );
    }, [firestore, user?.uid, currentDiagnosticId]);

    const prescriptionsQuery = useMemoFirebase(() => {
        if (!firestore || !user?.uid || !currentDiagnosticId) return null;
        return query(
            collection(firestore, `users/${user.uid}/prescriptions`),
            where('aiRecommended', '==', true),
            where('diagId', '==', currentDiagnosticId)
        );
    }, [firestore, user?.uid, currentDiagnosticId]);

    const { data: testReports, isLoading: isLoadingReports } = useCollection(testReportsQuery);
    const { data: prescriptions, isLoading: isLoadingPrescriptions } = useCollection(prescriptionsQuery);


    const handlePrint = () => {
        window.print();
    }

    return (
        <MainLayout>
            <style jsx global>{`
                @media print {
                    body > * {
                        display: none;
                    }
                    #printable-prescription, #printable-prescription * {
                        display: block;
                    }
                    #printable-prescription {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 100%;
                    }
                    /* Ensure backgrounds and borders are printed */
                    .printable-card {
                        -webkit-print-color-adjust: exact;
                        color-adjust: exact;
                        border: 1px solid #e5e7eb !important;
                        box-shadow: none !important;
                    }
                    .printable-item {
                        border: 1px solid #f3f4f6 !important;
                    }
                }
            `}</style>
            <Tabs defaultValue="diagnoses" className="w-full">
                <TabsList className="grid w-full grid-cols-3 print:hidden">
                    <TabsTrigger value="diagnoses">{t('AI Diagnoses')}</TabsTrigger>
                    <TabsTrigger value="reports">{t('Test Reports')}</TabsTrigger>
                    <TabsTrigger value="prescriptions">{t('Prescriptions')}</TabsTrigger>
                </TabsList>
                <TabsContent value="diagnoses">
                    <div className="grid gap-4 mt-4 md:grid-cols-2">
                        {aiDiagnoses.map(item => {
                            const img = getImage(item.imageId);
                            return (
                                <Card key={item.id}>
                                    <CardHeader>
                                        <CardTitle>{t(item.type)}</CardTitle>
                                        <CardDescription>{item.date}</CardDescription>
                                    </CardHeader>
                                    <CardContent className="flex items-start gap-4">
                                        {img && <Image data-ai-hint={img.imageHint} src={img.imageUrl} alt={img.description} width={80} height={80} className="rounded-md object-cover" />}
                                        <div>
                                            <p className="font-semibold">{t('Result')}:</p>
                                            <Badge variant="secondary">{item.result}</Badge>
                                        </div>
                                    </CardContent>
                                </Card>
                            )
                        })}
                    </div>
                </TabsContent>
                <TabsContent value="reports">
                    <Card className="mt-4">
                        <CardHeader>
                            <CardTitle>{t('Test Reports')}</CardTitle>
                             <CardDescription>Only showing reports for the current diagnosis.</CardDescription>
                        </CardHeader>
                        <CardContent>
                        {isLoadingReports ? (
                             <div className="flex justify-center items-center h-24">
                                <Loader2 className="animate-spin" />
                             </div>
                        ) : testReports && testReports.length > 0 ? (
                            <div className="grid gap-4 md:grid-cols-2">
                                {testReports.map(item => {
                                    const img = getImage("skinRash"); // Using a generic image for the report
                                    return (
                                        <Card key={item.id}>
                                            <CardHeader>
                                                <CardTitle>{t(item.fileMeta?.name || 'Test Report')}</CardTitle>
                                                <CardDescription>{new Date(item.createdAt).toLocaleDateString()}</CardDescription>
                                            </CardHeader>
                                            <CardContent className="space-y-2">
                                                {img && <Image data-ai-hint={img.imageHint} src={img.imageUrl} alt={img.description} width={200} height={100} className="rounded-md object-contain border p-2 mt-2" />}
                                            </CardContent>
                                        </Card>
                                    )
                                })}
                            </div>
                        ) : (
                            <p>No test reports found for this diagnosis.</p>
                        )}
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="prescriptions">
                    <Card id="printable-prescription" className="mt-4 printable-card">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>{t('AI Recommended Prescriptions')}</CardTitle>
                                <CardDescription>Only showing AI recommendations for the current diagnosis.</CardDescription>
                            </div>
                            <Button variant="outline" size="icon" onClick={handlePrint} className="print:hidden">
                                <Printer />
                                <span className="sr-only">{t('Print Prescription')}</span>
                            </Button>
                        </CardHeader>
                        <CardContent>
                             {isLoadingPrescriptions ? (
                                <div className="flex justify-center items-center h-24">
                                    <Loader2 className="animate-spin" />
                                </div>
                             ) : prescriptions && prescriptions.length > 0 ? (
                                <ul className="space-y-4">
                                    {prescriptions.map(item => (
                                        <li key={item.id} className="p-4 border rounded-lg shadow-sm bg-card printable-item">
                                            <p className="font-semibold text-card-foreground">{t(item.meds.join(', '))}</p>
                                        </li>
                                    ))}
                                </ul>
                             ) : (
                                <p>No AI-recommended prescriptions found for this diagnosis.</p>
                             )}
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </MainLayout>
    );
}
