'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import placeholderImages from '@/lib/placeholder-images.json';
import { useActivity } from "@/context/activity-context";
import { Button } from "@/components/ui/button";
import { Printer } from "lucide-react";
import { MainLayout } from "@/components/layout/main-layout";
import { useTranslation } from "react-i18next";

const testReports = [
    { id: 1, date: "2023-10-24", type: "Urine Strip", result: "All parameters normal.", imageId: "urineStrip" },
];

const prescriptions = [
    { id: 1, date: "2023-10-25", doctor: "Dr. A. Sharma", medicine: "Paracetamol 500mg", dosage: "1 tablet, twice a day for 3 days" },
    { id: 2, date: "2023-10-25", doctor: "Dr. A. Sharma", medicine: "Cetirizine 10mg", dosage: "1 tablet at night for 5 days" },
];

export default function RecordsPage() {
    const { t } = useTranslation();
    const { aiDiagnoses } = useActivity();
    const getImage = (id: string | null) => placeholderImages.placeholderImages.find(img => img.id === id);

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
                    <div className="grid gap-4 mt-4 md:grid-cols-2">
                         {testReports.map(item => {
                            const img = getImage(item.imageId);
                            return (
                                <Card key={item.id}>
                                    <CardHeader>
                                        <CardTitle>{t(item.type)}</CardTitle>
                                        <CardDescription>{item.date}</CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-2">
                                        <p className="font-semibold">{t('Interpretation')}:</p>
                                        <p>{t(item.result)}</p>
                                        {img && <Image data-ai-hint={img.imageHint} src={img.imageUrl} alt={img.description} width={200} height={100} className="rounded-md object-contain border p-2 mt-2" />}
                                    </CardContent>
                                </Card>
                            )
                        })}
                    </div>
                </TabsContent>
                <TabsContent value="prescriptions">
                    <Card id="printable-prescription" className="mt-4 printable-card">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>{t('Prescription from Dr. A. Sharma')}</CardTitle>
                                <CardDescription>2023-10-25</CardDescription>
                            </div>
                            <Button variant="outline" size="icon" onClick={handlePrint} className="print:hidden">
                                <Printer />
                                <span className="sr-only">{t('Print Prescription')}</span>
                            </Button>
                        </CardHeader>
                        <CardContent>
                            <ul className="space-y-4">
                                {prescriptions.map(item => (
                                    <li key={item.id} className="p-4 border rounded-lg shadow-sm bg-card printable-item">
                                        <p className="font-semibold text-card-foreground">{t(item.medicine)}</p>
                                        <p className="text-sm text-muted-foreground">{t(item.dosage)}</p>
                                    </li>
                                ))}
                            </ul>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </MainLayout>
    );
}
