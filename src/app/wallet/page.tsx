import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { PlusCircle } from "lucide-react";

const transactions = [
  { id: "TXN001", date: "2023-10-25", description: "Dr. Sharma Consult", amount: "- ₹150", status: "Paid" },
  { id: "TXN002", date: "2023-10-24", description: "UPI Top-up", amount: "+ ₹500", status: "Success" },
  { id: "TXN003", date: "2023-10-22", description: "NGO Subsidy", amount: "+ ₹200", status: "Success" },
  { id: "TXN004", date: "2023-10-20", description: "Skin Analysis", amount: "- ₹50", status: "Paid" },
];

export default function WalletPage() {
    return (
        <div className="grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-1">
                <CardHeader>
                    <CardTitle>Health Wallet Balance</CardTitle>
                    <CardDescription>Your available credit for services.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="text-5xl font-bold text-primary">₹500.00</p>
                    <Button className="w-full">
                        <PlusCircle className="mr-2"/>
                        Add Funds
                    </Button>
                </CardContent>
            </Card>
            <Card className="lg:col-span-2">
                <CardHeader>
                    <CardTitle>Transaction History</CardTitle>
                    <CardDescription>A record of your wallet activity.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Description</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead className="text-right">Amount</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {transactions.map((tx) => (
                                <TableRow key={tx.id}>
                                    <TableCell className="font-medium">{tx.description}</TableCell>
                                    <TableCell className="text-muted-foreground">{tx.date}</TableCell>
                                    <TableCell className={`text-right font-semibold ${tx.amount.startsWith('+') ? 'text-green-600' : ''}`}>
                                        {tx.amount}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
