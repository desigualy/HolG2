// services/agents/statusService.ts
import { AgentStatus } from '@/types/admin';

// Mock data - replace with real agent status checks
const mockAgentStatus: AgentStatus[] = [
  { name: 'Ch@', status: 'online', uptime: '99.8%', lastPing: new Date().toISOString() },
  { name: 'MsTravElle', status: 'online', uptime: '99.7%', lastPing: new Date(Date.now() - 30000).toISOString() },
  { name: 'Oracle', status: 'online', uptime: '100%', lastPing: new Date().toISOString() },
  { name: 'Troll', status: 'degraded', uptime: '95.2%', lastPing: new Date(Date.now() - 120000).toISOString() },
  { name: 'CARTA', status: 'online', uptime: '99.5%', lastPing: new Date().toISOString() },
  { name: 'CartElle', status: 'online', uptime: '99.3%', lastPing: new Date().toISOString() },
  { name: 'CaptainFailSafe', status: 'online', uptime: '100%', lastPing: new Date().toISOString() },
  { name: 'DogsBod-i', status: 'online', uptime: '99.9%', lastPing: new Date().toISOString() },
  { name: 'He@l', status: 'online', uptime: '99.8%', lastPing: new Date().toISOString() },
  { name: 'MissTriv', status: 'maintenance', uptime: '98.7%', lastPing: new Date(Date.now() - 600000).toISOString() },
];

export async function fetchAgentStatus(): Promise<AgentStatus[]> {
  // In a real implementation:
  // This would query each agent's health endpoint or a central status service
  return mockAgentStatus;
}