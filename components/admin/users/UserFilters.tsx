// components/admin/users/UserFilters.tsx
'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface UserFiltersProps {
  currentRole: string;
  currentStatus: string;
}

export default function UserFilters({ 
  currentRole, 
  currentStatus 
}: UserFiltersProps) {
  const router = useRouter();
  const [role, setRole] = useState(currentRole);
  const [status, setStatus] = useState(currentStatus);

  useEffect(() => {
    setRole(currentRole);
    setStatus(currentStatus);
  }, [currentRole, currentStatus]);

  const applyFilters = () => {
    const params = new URLSearchParams(window.location.search);
    
    if (role && role !== 'all') params.set('role', role);
    else params.delete('role');
    
    if (status && status !== 'all') params.set('status', status);
    else params.delete('status');
    
    params.delete('page');
    
    router.push(`/admin/users?${params.toString()}`);
  };

  const clearFilters = () => {
    setRole('all');
    setStatus('all');
    const params = new URLSearchParams(window.location.search);
    params.delete('role');
    params.delete('status');
    params.delete('page');
    router.push(`/admin/users?${params.toString()}`);
  };

  return (
    <div className="flex flex-col sm:flex-row gap-4 items-end">
      <div className="w-full sm:w-48">
        <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
        <Select value={role} onValueChange={setRole}>
          <SelectTrigger>
            <SelectValue placeholder="All Roles" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Roles</SelectItem>
            <SelectItem value="user">User</SelectItem>
            <SelectItem value="agent">Agent</SelectItem>
            <SelectItem value="moderator">Moderator</SelectItem>
            <SelectItem value="admin">Admin</SelectItem>
          </SelectContent>
        </Select>
      </div>
      
      <div className="w-full sm:w-48">
        <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger>
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
            <SelectItem value="suspended">Suspended</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
          </SelectContent>
        </Select>
      </div>
      
      <div className="flex space-x-2">
        <Button onClick={applyFilters} variant="default">
          Apply Filters
        </Button>
        <Button onClick={clearFilters} variant="outline">
          Clear
        </Button>
      </div>
    </div>
  );
}