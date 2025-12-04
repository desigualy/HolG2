// components/ai/AgentShowcase.tsx
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { AgentProfile } from '@/types/agent';
import AgentStatusLight from '@/components/agents/AgentStatusLight';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ChevronRight } from 'lucide-react';
import Link from 'next/link';

interface AgentShowcaseProps {
  agents: AgentProfile[];
}

// Map backend agent status to AgentStatusLight's visual states
const mapStatusToLight = (
  status: AgentProfile['status'],
): 'idle' | 'thinking' | 'active' => {
  switch (status) {
    case 'online':
      return 'active';
    case 'busy':
      return 'thinking';
    // treat offline / maintenance as idle
    case 'offline':
    case 'maintenance':
    default:
      return 'idle';
  }
};

export default function AgentShowcase({ agents }: AgentShowcaseProps) {
  return (
    <section className="py-16">
      <div className="mb-16 text-center">
        <h2 className="mb-4 text-3xl font-bold text-gray-900">
          Your Personal Travel Squad
        </h2>
        <p className="mx-auto max-w-3xl text-xl text-gray-600">
          Each agent specializes in different aspects of travel, working together
          to create your perfect journey
        </p>
      </div>

      <div className="mb-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
        {agents.slice(0, 3).map(agent => (
          <Card
            key={agent.id}
            className="h-full transition-shadow duration-300 hover:shadow-lg"
          >
            <CardHeader className="flex flex-row items-start gap-4 pb-3">
              <Avatar className="h-16 w-16">
                <AvatarImage src={agent.avatar_url} alt={agent.name} />
                <AvatarFallback className="bg-emerald-100 text-2xl text-emerald-800">
                  {agent.name.charAt(0)}
                </AvatarFallback>
              </Avatar>

              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <CardTitle className="text-xl">{agent.name}</CardTitle>
                  <AgentStatusLight status={mapStatusToLight(agent.status)} />
                </div>
                <p className="font-medium text-emerald-600">
                  {agent.title}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {agent.tags.slice(0, 2).map(tag => (
                    <Badge
                      key={tag}
                      variant="agentTag"
                      className="border border-emerald-200 bg-emerald-50 text-emerald-700"
                    >
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardHeader>

            <CardContent>
              <p className="mb-4 text-gray-600">{agent.description}</p>
              <div className="flex items-center justify-between border-t border-gray-100 pt-3">
                <span className="text-sm text-gray-500">
                  <span className="font-medium">Specialty:</span>{' '}
                  {agent.capabilities[0]?.title}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="text-center">
        <Button variant="outline" size="lg" className="text-lg">
          <Link
            href="/AgentNetwork"
            className="flex items-center justify-center"
          >
            Meet All Agents <ChevronRight className="ml-2 h-5 w-5" />
          </Link>
        </Button>
      </div>
    </section>
  );
}
