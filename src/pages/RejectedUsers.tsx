import React from 'react';
import { useVerification } from '@/hooks/useVerification';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { StatusChip } from '@/components/common/StatusChip';
import { format } from 'date-fns';
import { 
  UserX, 
  Search,
  Calendar,
  AlertTriangle,
  RotateCcw
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export const RejectedUsers = () => {
  const { verifications, loading } = useVerification();
  const rejectedUsers = verifications.filter(v => v.status === 'Rejected');

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Rejected Requests</h1>
          <p className="text-slate-400 mt-1">History of declined verification attempts.</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <Input 
            placeholder="Search rejected..." 
            className="pl-10 w-[250px] bg-slate-900 border-slate-800 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/50 backdrop-blur-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-900/80">
            <TableRow className="border-slate-800 hover:bg-transparent">
              <TableHead className="text-slate-300 font-bold">User Name</TableHead>
              <TableHead className="text-slate-300 font-bold">Email</TableHead>
              <TableHead className="text-slate-300 font-bold">Role</TableHead>
              <TableHead className="text-slate-300 font-bold">Status</TableHead>
              <TableHead className="text-slate-300 font-bold">Rejected Date</TableHead>
              <TableHead className="text-slate-300 font-bold text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={5} className="h-32 text-center text-slate-500">Loading rejected requests...</TableCell></TableRow>
            ) : rejectedUsers.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="h-32 text-center text-slate-500">No rejected requests found.</TableCell></TableRow>
            ) : (
              rejectedUsers.map((user) => (
                <TableRow key={user.id} className="border-slate-800 hover:bg-slate-800/30 transition-colors">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-rose-500/10 flex items-center justify-center text-rose-500 font-bold shrink-0">
                        {user.profiles?.full_name?.charAt(0) || 'U'}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-slate-200 truncate">{user.profiles?.full_name || 'Anonymous'}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-slate-400">{user.profiles?.email}</TableCell>
                  <TableCell>
                    <span className="capitalize text-slate-300 text-sm italic">{user.role}</span>
                  </TableCell>
                  <TableCell>
                    <StatusChip status="Rejected" />
                  </TableCell>
                  <TableCell className="text-slate-400 text-sm">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5" />
                      {format(new Date(user.created_at), 'MMM dd, yyyy')}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" className="text-slate-400 hover:text-blue-400">
                      <RotateCcw className="w-4 h-4 mr-2" />
                      Re-review
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};
