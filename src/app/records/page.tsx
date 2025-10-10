import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import placeholderImages from '@/lib/placeholder-images.json';

const aiDiagnoses = [
    { id: 1, date: "2023-10-27", type: "Skin Analysis", result: "Eczema (70%)", imageId: "skinRash" },
    { id: 2, date: "2023-10-26", type: "Voice Triage", result: "Common Cold (85%)", imageId: null },
];

const testReports = [
    { id: 1, date: "2023-10-24", type: "Urine Strip", result: "All parameters normal.", imageId: "urineStrip" },
];

const prescriptions = [
    { id: 1, date: "2023-10-25", doctor: "Dr. A. Sharma", medicine: "Paracetamol 500mg", dosage: "1 tablet, twice a day for 3 days" },
    { id: 2, date: "2023-10-25", doctor: "Dr. A. Sharma", medicine: "Cetirizine 10mg", dosage: "1 tablet at night for 5 days" },
];

export default function RecordsPage() {
    const getImage = (id: string | null) => placeholderImages.placeholderImages.find(img => img.id === id);

    return (
        <Tabs defaultValue="diagnoses" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="diagnoses">AI Diagnoses</TabsTrigger>
                <TabsTrigger value="reports">Test Reports</TabsTrigger>
                <TabsTrigger value="prescriptions">Prescriptions</TabsTrigger>
            </TabsList>
            <TabsContent value="diagnoses">
                <div className="grid gap-4 mt-4 md:grid-cols-2">
                    {aiDiagnoses.map(item => {
                        const img = getImage(item.imageId);
                        return (
                            <Card key={item.id}>
                                <CardHeader>
                                    <CardTitle>{item.type}</CardTitle>
                                    <CardDescription>{item.date}</CardDescription>
                                </CardHeader>
                                <CardContent className="flex items-start gap-4">
                                    {img && <Image data-ai-hint={img.imageHint} src={img.imageUrl} alt={img.description} width={80} height={80} className="rounded-md object-cover" />}
                                    <div>
                                        <p className="font-semibold">Result:</p>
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
                                    <CardTitle>{item.type}</CardTitle>
                                    <CardDescription>{item.date}</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-2">
                                    <p className="font-semibold">Interpretation:</p>
                                    <p>{item.result}</p>
                                    {img && <Image data-ai-hint={img.imageHint} src={img.imageUrl} alt={img.description} width={200} height={100} className="rounded-md object-contain border p-2 mt-2" />}
                                </CardContent>
                            </Card>
                        )
                    })}
                </div>
            </TabsContent>
            <TabsContent value="prescriptions">
                <Card className="mt-4">
                    <CardHeader>
                        <CardTitle>Prescription from Dr. A. Sharma</CardTitle>
                        <CardDescription>2023-10-25</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ul className="space-y-4">
                            {prescriptions.map(item => (
                                <li key={item.id} className="p-4 border rounded-lg shadow-sm bg-card">
                                    <p className="font-semibold text-card-foreground">{item.medicine}</p>
                                    <p className="text-sm text-muted-foreground">{item.dosage}</p>
                                </li>
                            ))}
                        </ul>
                    </CardContent>
                </Card>
            </TabsContent>
        </Tabs>
    );
}
