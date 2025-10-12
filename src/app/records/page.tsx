
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Image from "next/image";
import { useActivity } from "@/context/activity-context";
import { Button } from "@/components/ui/button";
import { Printer, Loader2 } from "lucide-react";
import { MainLayout } from "@/components/layout/main-layout";
import { useTranslation } from "react-i18next";
import { useCollection, useFirebase } from "@/firebase";
import { collection, query, where } from "firebase/firestore";
import { useMemo } from "react";
import { AppHeader } from "@/components/layout/header";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type MedicationInfo = {
    name: string;
    instructions: string;
};

// Helper function to parse the medication string
const parseMedication = (medString: string): MedicationInfo => {
    if (!medString) return { name: "N/A", instructions: "No information provided." };

    const parts = medString.split(',');
    if (parts.length > 1) {
        // Assume the first part is the name and the rest is instructions
        const name = parts[0].trim();
        const instructions = parts.slice(1).join(',').trim();
        return { name, instructions };
    }
    // If there's no comma, assume the whole string is the medication name
    return { name: medString, instructions: "Please follow doctor's advice." };
};


export default function RecordsPage() {
    const { t } = useTranslation();
    
    const { firestore, user } = useFirebase();
    const { currentDiagnosticId } = useActivity();

    const testReportsQuery = useMemo(() => {
        if (!firestore || !user?.uid || !currentDiagnosticId) return null;
        return query(
            collection(firestore, `users/${user.uid}/testReports`),
            where('diagId', '==', currentDiagnosticId)
        );
    }, [firestore, user?.uid, currentDiagnosticId]);

    const prescriptionsQuery = useMemo(() => {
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
        <>
            <AppHeader />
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
                            border-bottom: 1px solid #f3f4f6 !important;
                        }
                    }
                `}</style>
                <Tabs defaultValue="reports" className="w-full">
                    <TabsList className="grid w-full grid-cols-2 print:hidden">
                        <TabsTrigger value="reports">{t('Test Reports')}</TabsTrigger>
                        <TabsTrigger value="prescriptions">{t('Prescriptions')}</TabsTrigger>
                    </TabsList>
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
                                        return (
                                            <Card key={item.id}>
                                                <CardHeader>
                                                    <CardTitle>{t(item.fileMeta?.name || 'Test Report')}</CardTitle>
                                                    <CardDescription>{new Date(item.createdAt).toLocaleDateString()}</CardDescription>
                                                </CardHeader>
                                                <CardContent className="space-y-2">
                                                    {item.testImage && <Image src={item.testImage} alt={item.fileMeta?.name || 'Uploaded test image'} width={200} height={100} className="rounded-md object-contain border p-2 mt-2" />}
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
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Medication</TableHead>
                                                <TableHead>Dosage & Instructions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {prescriptions.flatMap(item => 
                                                item.meds.map((medString: string, index: number) => {
                                                    const { name, instructions } = parseMedication(medString);
                                                    return (
                                                        <TableRow key={`${item.id}-${index}`} className="printable-item">
                                                            <TableCell className="font-semibold">{t(name)}</TableCell>
                                                            <TableCell>{t(instructions)}</TableCell>
                                                        </TableRow>
                                                    )
                                                })
                                            )}
                                        </TableBody>
                                    </Table>
                                ) : (
                                    <p>No AI-recommended prescriptions found for this diagnosis.</p>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </MainLayout>
        </>
    );
}
