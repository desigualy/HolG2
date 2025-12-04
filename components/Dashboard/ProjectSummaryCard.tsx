
import React from 'react';

export interface ProjectSummary {
  id: string;
  name: string;
  updatedAt: string;
  status: 'active' | 'paused' | 'complete';
}

export interface ProjectSummaryCardProps {
  project: ProjectSummary;
}

const ProjectSummaryCard: React.FC<ProjectSummaryCardProps> = ({ project }) => {
  return (
    <article className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 space-y-1 text-xs">
      <h3 className="text-sm font-semibold text-zinc-100">{project.name}</h3>
      <p className="text-zinc-400">
        Updated {new Date(project.updatedAt).toLocaleString()}
      </p>
      <p className="text-zinc-300 capitalize">{project.status}</p>
    </article>
  );
};
export default ProjectSummaryCard;
