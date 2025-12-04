
import React from 'react';
import TrollAlert from './TrollAlert';
import TrollInterventionList from './TrollInterventionList';
import TrollPatternGraph from './TrollPatternGraph';

export interface TrollConsoleProps {
  alerts: React.ComponentProps<typeof TrollAlert>[];
  interventions: React.ComponentProps<typeof TrollInterventionList>['items'];
  patterns: React.ComponentProps<typeof TrollPatternGraph>['points'];
}

export const TrollConsole: React.FC<TrollConsoleProps> = ({
  alerts,
  interventions,
  patterns,
}) => {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <div className="md:col-span-2 space-y-3">
        <div className="space-y-2">
          {alerts.map((a, index) => (
            <TrollAlert key={index} {...a} />
          ))}
          {alerts.length === 0 && (
            <p className="text-[11px] text-zinc-500">
              Troll sees no active disruption at the moment.
            </p>
          )}
        </div>
        <TrollPatternGraph points={patterns} />
      </div>
      <div>
        <TrollInterventionList items={interventions} />
      </div>
    </div>
  );
};

export default TrollConsole;
