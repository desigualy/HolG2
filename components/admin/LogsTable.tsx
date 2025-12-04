// components/admin/LogsTable.tsx
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import {
  ArrowUpDown,
  Info,
  ExternalLink,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Filter,
  Eye,
  EyeOff,
} from 'lucide-react';
import { cn } from '@/utils/cn';

// Local log shape used by the admin logs table
type LogSeverity = 'error' | 'warn' | 'info' | 'success';

export interface SystemLog {
  id: string;
  timestamp: string;
  severity: LogSeverity;
  feature?: string | null;
  agent?: string | null;
  message: string;
  userId?: string | null;
  sessionId?: string | null;
  metadata?: Record<string, unknown> | null;
}

interface LogsTableProps {
  logs: SystemLog[];
  className?: string;
}

type SortKey = 'timestamp' | 'severity' | 'feature' | 'agent';

export function LogsTable({ logs, className }: LogsTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('timestamp');
  const [sortAsc, setSortAsc] = useState(false);
  const [showContext, setShowContext] = useState(true);

  const sortedLogs = [...logs].sort((a, b) => {
    if (sortKey === 'timestamp') {
      const aTime = new Date(a.timestamp).getTime();
      const bTime = new Date(b.timestamp).getTime();
      return sortAsc ? aTime - bTime : bTime - aTime;
    }

    const aVal = (a[sortKey] || '').toString().toLowerCase();
    const bVal = (b[sortKey] || '').toString().toLowerCase();
    if (aVal < bVal) return sortAsc ? -1 : 1;
    if (aVal > bVal) return sortAsc ? 1 : -1;
    return 0;
  });

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc(prev => !prev);
    } else {
      setSortKey(key);
      setSortAsc(false);
    }
  };

  const severityBadge = (severity: SystemLog['severity']) => {
    switch (severity) {
      case 'error':
        return (
          <span className="inline-flex items-center gap-1 rounded-full border border-red-500/40 bg-red-500/10 px-2 py-0.5 text-xs font-medium text-red-300">
            <XCircle className="h-3 w-3" />
            Error
          </span>
        );
      case 'warn':
        return (
          <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-200">
            <AlertTriangle className="h-3 w-3" />
            Warning
          </span>
        );
      case 'info':
      default:
        return (
          <span className="inline-flex items-center gap-1 rounded-full border border-sky-500/40 bg-sky-500/10 px-2 py-0.5 text-xs font-medium text-sky-200">
            <Info className="h-3 w-3" />
            Info
          </span>
        );
      case 'success':
        return (
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-200">
            <CheckCircle2 className="h-3 w-3" />
            Success
          </span>
        );
    }
  };

  return (
    <div
      className={cn(
        'rounded-2xl border border-slate-800 bg-slate-950/80',
        className,
      )}
    >
      <div className="flex items-center justify-between border-b border-slate-800 px-3 py-2.5 sm:px-4">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-200">
            System Logs
          </span>
          <span className="rounded-full border border-slate-700 bg-slate-900 px-2 py-0.5 text-[10px] text-slate-300">
            {logs.length} entries
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-[10px] text-slate-300">
          <button
            type="button"
            onClick={() => setShowContext(prev => !prev)}
            className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-900 px-2 py-1 text-[10px] text-slate-200 hover:border-slate-500 hover:text-white"
          >
            {showContext ? (
              <>
                <EyeOff className="h-3 w-3" />
                Hide context
              </>
            ) : (
              <>
                <Eye className="h-3 w-3" />
                Show context
              </>
            )}
          </button>

          <span className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-900 px-2 py-1 text-[10px] text-slate-300">
            <Filter className="h-3 w-3" />
            Sorted by {sortKey} {sortAsc ? '↑' : '↓'}
          </span>
        </div>
      </div>

      <div className="relative max-h-[480px] overflow-auto">
        <table className="min-w-full text-left text-xs text-slate-200">
          <thead className="sticky top-0 z-10 border-b border-slate-800 bg-slate-950/95 backdrop-blur">
            <tr>
              <th className="px-3 py-2 sm:px-4">
                <button
                  type="button"
                  onClick={() => handleSort('timestamp')}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-300 hover:text-white"
                >
                  Time
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-3 py-2 sm:px-4">
                <button
                  type="button"
                  onClick={() => handleSort('severity')}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-300 hover:text-white"
                >
                  Severity
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-3 py-2 sm:px-4">
                <button
                  type="button"
                  onClick={() => handleSort('feature')}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-300 hover:text-white"
                >
                  Feature
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-3 py-2 sm:px-4">
                <button
                  type="button"
                  onClick={() => handleSort('agent')}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-300 hover:text-white"
                >
                  Agent
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-3 py-2 sm:px-4">Message</th>
              {showContext && (
                <th className="px-3 py-2 sm:px-4">Context</th>
              )}
              <th className="px-3 py-2 text-right sm:px-4">Details</th>
            </tr>
          </thead>
          <tbody>
            {sortedLogs.map(log => (
              <tr
                key={log.id}
                className="border-b border-slate-800/60 hover:bg-slate-900/60"
              >
                <td className="px-3 py-2.5 text-[11px] text-slate-300 sm:px-4">
                  <div className="flex flex-col">
                    <span>
                      {formatDistanceToNow(new Date(log.timestamp), {
                        addSuffix: true,
                      })}
                    </span>
                    <span className="text-[10px] text-slate-500">
                      {new Date(log.timestamp).toLocaleString()}
                    </span>
                  </div>
                </td>
                <td className="px-3 py-2.5 sm:px-4">
                  {severityBadge(log.severity)}
                </td>
                <td className="px-3 py-2.5 text-[11px] text-slate-200 sm:px-4">
                  {log.feature || '—'}
                </td>
                <td className="px-3 py-2.5 text-[11px] text-slate-200 sm:px-4">
                  {log.agent || '—'}
                </td>
                <td className="px-3 py-2.5 text-[11px] text-slate-100 sm:px-4">
                  <div className="line-clamp-3 break-words">
                    {log.message}
                  </div>
                </td>
                {showContext && (
                  <td className="px-3 py-2.5 text-[11px] text-slate-300 sm:px-4">
                    <div className="flex flex-col gap-1">
                      {log.userId && (
                        <span className="text-[10px] text-slate-400">
                          user:{' '}
                          <span className="text-slate-200">
                            {log.userId}
                          </span>
                        </span>
                      )}
                      {log.sessionId && (
                        <span className="text-[10px] text-slate-400">
                          session:{' '}
                          <span className="text-slate-200">
                            {log.sessionId}
                          </span>
                        </span>
                      )}
                      {log.metadata && (
                        <span className="text-[10px] text-slate-400">
                          meta keys:{' '}
                          <span className="text-slate-200">
                            {Object.keys(log.metadata)
                              .slice(0, 4)
                              .join(', ') || '—'}
                          </span>
                        </span>
                      )}
                    </div>
                  </td>
                )}
                <td className="px-3 py-2.5 text-right text-[11px] sm:px-4">
                  <Link
                    href={`/admin/logs/${log.id}`}
                    className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-900 px-2 py-1 text-[10px] text-slate-100 hover:border-slate-500 hover:text-white"
                  >
                    View
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                </td>
              </tr>
            ))}

            {sortedLogs.length === 0 && (
              <tr>
                <td
                  colSpan={showContext ? 7 : 6}
                  className="px-3 py-8 text-center text-[11px] text-slate-400 sm:px-4"
                >
                  No logs found for this period or filter set.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default LogsTable;
