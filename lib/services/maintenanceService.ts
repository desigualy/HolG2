export interface MaintenanceWindow {
  id: string;
  message: string;
  startsAt: string;
  endsAt?: string;
}

const windows: MaintenanceWindow[] = [];

export function scheduleMaintenance(window: MaintenanceWindow): void {
  windows.push(window);
}

export function listMaintenance(): MaintenanceWindow[] {
  return [...windows];
}
