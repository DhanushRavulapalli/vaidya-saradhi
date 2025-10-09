import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

const activities = [
  {
    id: "REC001",
    type: "Skin Analysis",
    date: "2023-10-27",
    result: "Eczema (70%)",
    status: "Completed",
  },
  {
    id: "REC002",
    type: "Voice Triage",
    date: "2023-10-26",
    result: "Common Cold (85%)",
    status: "Completed",
  },
  {
    id: "REC003",
    type: "Doctor Consult",
    date: "2023-10-25",
    result: "Prescription Added",
    status: "Follow-up",
  },
  {
    id: "REC004",
    type: "Urine Strip",
    date: "2023-10-24",
    result: "Normal",
    status: "Completed",
  },
];


export function RecentActivity() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>A summary of your recent health interactions.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Type</TableHead>
              <TableHead>Result</TableHead>
              <TableHead className="text-right">Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {activities.map((activity) => (
              <TableRow key={activity.id}>
                <TableCell className="font-medium">{activity.type}</TableCell>
                <TableCell>
                  <Badge variant={activity.status === 'Follow-up' ? 'destructive' : 'secondary'}>{activity.result}</Badge>
                </TableCell>
                <TableCell className="text-right">{activity.date}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
