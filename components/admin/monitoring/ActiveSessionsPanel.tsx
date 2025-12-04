// components/admin/monitoring/ActiveSessionsPanel.tsx
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Session } from '@/types/admin';
import { Skeleton } from '@/components/ui/skeleton';

interface ActiveSessionsPanelProps {
  sessions: Session[];
}

export default function ActiveSessionsPanel({ sessions }: ActiveSessionsPanelProps) {
  if (!sessions || sessions.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Active Sessions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center justify-between p-3 border rounded-lg">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-16" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Active Sessions</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Duration</TableHead>
              <TableHead>Agent</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sessions.map(session => (
              <TableRow key={session.id}>
                <TableCell className="font-medium">
                  {session.user.name}
                  <div className="text-xs text-gray-500">{session.user.email}</div>
                </TableCell>
                <TableCell>
                  {session.location.city}, {session.location.country}
                  <div className="text-xs text-gray-500">{session.ip}</div>
                </TableCell>
                <TableCell>{session.duration}</TableCell>
                <TableCell>{session.agent}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}