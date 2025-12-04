import React from 'react';

export interface JobSummary {
  id: string;
  title: string;
  location: string;
  type: string;
}

export interface JobsListProps {
  jobs: JobSummary[];
}

const JobsList: React.FC<JobsListProps> = ({ jobs }) => {
  if (!jobs.length) {
    return (
      <p className="text-xs text-zinc-400">
        No roles are currently listed for this search.
      </p>
    );
  }

  return (
    <ul className="space-y-2 text-xs">
      {jobs.map((job) => (
        <li
          key={job.id}
          className="rounded-lg border border-zinc-800 bg-zinc-950/70 px-3 py-2"
        >
          <p className="text-sm font-semibold text-zinc-100">{job.title}</p>
          <p className="text-[11px] text-zinc-400">
            {job.location} · {job.type}
          </p>
        </li>
      ))}
    </ul>
  );
};

export default JobsList;
