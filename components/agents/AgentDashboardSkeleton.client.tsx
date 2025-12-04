"use client";

import React from "react";

/**
 * Lightweight loading skeleton for the Agent Dashboard.
 * Provides a stable layout while agent configuration and state hydrate.
 */
const AgentDashboardSkeleton: React.FC = () => {
  return (
    <div className="space-y-4 animate-pulse" aria-label="Loading agent dashboard">
      <div className="h-8 w-48 rounded-md bg-muted" />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3 rounded-lg border p-4">
          <div className="h-4 w-32 rounded bg-muted" />
          <div className="h-3 w-full rounded bg-muted" />
          <div className="h-3 w-5/6 rounded bg-muted" />
          <div className="h-3 w-2/3 rounded bg-muted" />
        </div>
        <div className="space-y-3 rounded-lg border p-4">
          <div className="h-4 w-40 rounded bg-muted" />
          <div className="h-3 w-full rounded bg-muted" />
          <div className="h-3 w-3/4 rounded bg-muted" />
          <div className="h-3 w-1/2 rounded bg-muted" />
        </div>
      </div>
      <div className="space-y-2 rounded-lg border p-4">
        <div className="h-4 w-24 rounded bg-muted" />
        <div className="flex gap-2">
          <div className="h-9 flex-1 rounded bg-muted" />
          <div className="h-9 flex-1 rounded bg-muted" />
          <div className="h-9 flex-1 rounded bg-muted" />
        </div>
      </div>
    </div>
  );
};

export default AgentDashboardSkeleton;
