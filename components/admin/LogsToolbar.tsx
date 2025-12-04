// components/admin/LogsToolbar.tsx
'use client';

import { Button } from '@/components/ui/button';
import { DownloadIcon, RefreshCw } from 'lucide-react';

export default function LogsToolbar() {
  const handleExport = () => {
    // Implementation for export functionality
    console.log('Export logs');
  };

  const handleRefresh = () => {
    window.location.reload();
  };

  return (
    <div className="flex space-x-2">
      <Button variant="outline" onClick={handleRefresh}>
        <RefreshCw className="h-4 w-4 mr-2" />
        Refresh
      </Button>
      <Button variant="outline" onClick={handleExport}>
        <DownloadIcon className="h-4 w-4 mr-2" />
        Export
      </Button>
    </div>
  );
}