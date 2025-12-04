// components/admin/monitoring/AgentStatusGrid.tsx
import { AgentStatus } from '@/types/admin';
import StatusBadge from '@/components/ui/StatusBadge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

interface AgentStatusGridProps {
  agents: AgentStatus[];
}

export default function AgentStatusGrid({ agents }: AgentStatusGridProps) {
  if (!agents || agents.length === 0) {
    return (
      <Card>
        <CardContent className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 p-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="flex flex-col items-center p-4 border rounded-lg">
              <Skeleton className="h-6 w-16 mb-2" />
              <Skeleton className="h-4 w-12" />
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 p-6">
        {agents.map(agent => (
          <div 
            key={agent.name} 
            className="flex flex-col items-center p-4 border rounded-lg hover:bg-gray-50 transition-colors"
          >
            <div className="text-lg font-medium mb-2">{agent.name}</div>
            <StatusBadge status={agent.status} />
            <div className="mt-2 text-sm text-gray-500">
              {agent.uptime} uptime
            </div>
            {agent.lastPing && (
              <div className="text-xs text-gray-400 mt-1">
                Last ping: {new Date(agent.lastPing).toLocaleTimeString()}
              </div>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}