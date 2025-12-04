
import React from 'react';
import HealMetrics from './HealMetrics';
import InterventionTimeline from './InterventionTimeline';
import SafetyChecklist from './SafetyChecklist';

export interface HealDashboardProps {
  metrics: React.ComponentProps<typeof HealMetrics>['metrics'];
  interventions: React.ComponentProps<typeof InterventionTimeline>['events'];
  checklist: React.ComponentProps<typeof SafetyChecklist>['items'];
}

export const HealDashboard: React.FC<HealDashboardProps> = ({
  metrics,
  interventions,
  checklist,
}) => {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <div className="md:col-span-2 space-y-4">
        <HealMetrics metrics={metrics} />
        <InterventionTimeline events={interventions} />
      </div>
      <div className="space-y-4">
        <SafetyChecklist items={checklist} />
      </div>
    </div>
  );
};

export default HealDashboard;
