// components/admin/monitoring/RecentErrorsTable.tsx
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { LogEntry } from '@/types/logs';
import { formatDate } from '@/utils/date';
import LogLevelBadge from '@/components/admin/LogLevelBadge';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

interface RecentErrorsTableProps {
  errors: LogEntry[];
}

export default function RecentErrorsTable({ errors }: RecentErrorsTableProps) {
  if (!errors || errors.length === 0) {
    return (
      <div className="border rounded-lg p-6 text-center text-gray-500">
        No critical errors in the last 24 hours
      </div>
    );
  }

  return (
    <div className="border rounded-lg overflow-hidden">
      <Table>
        <TableHeader className="bg-gray-50">
          <TableRow>
            <TableHead>Time</TableHead>
            <TableHead>Level</TableHead>
            <TableHead>Message</TableHead>
            <TableHead>Path</TableHead>
            <TableHead>User</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {errors.map((error) => {
            // Normalize level so LogLevelBadge never sees "critical"
            const normalizedLevel: 'debug' | 'info' | 'warn' | 'error' =
              error.level === 'critical' ? 'error' : error.level;

            return (
              <TableRow key={error.id} className="hover:bg-gray-50">
                <TableCell className="whitespace-nowrap">
                  {formatDate(new Date(error.timestamp))}
                </TableCell>
                <TableCell>
                  <LogLevelBadge level={normalizedLevel} />
                </TableCell>
                <TableCell className="max-w-xs truncate">
                  {error.message}
                </TableCell>
                <TableCell className="whitespace-nowrap">
                  {error.path}
                </TableCell>
                <TableCell>
                  {error.user_id ? (
                    <Link
                      href={`/admin/users/${error.user_id}`}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      {error.user_id.substring(0, 8)}
                    </Link>
                  ) : (
                    'System'
                  )}
                </TableCell>
                <TableCell>
                  <Link href={`/admin/logs/${error.id}`}>
                    <Button variant="outline" size="sm">
                      Details
                    </Button>
                  </Link>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
