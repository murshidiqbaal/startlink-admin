import { StatusChip } from '@/components/common/StatusChip';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { useVerification } from '@/hooks/useVerification';
import { format } from 'date-fns';
import {
  Calendar,
  MoreVertical,
  Search,
  ShieldPlus
} from 'lucide-react';

export const ApprovedUsers = () => {
  const { verifications, loading } = useVerification();
  const approvedUsers = verifications.filter(v => v.status === 'Approved');

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Approved Users</h1>
          <p className="text-slate-400 mt-1">Directory of all verified innovators, investors, and mentors.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <Input
              placeholder="Search users..."
              className="pl-10 w-[250px] bg-slate-900 border-slate-800 focus:ring-blue-500"
            />
          </div>
          <Button variant="outline" className="border-slate-800 bg-slate-900 hover:bg-slate-800">
            Export CSV
          </Button>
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
              <TableHead className="text-slate-300 font-bold">Verified Date</TableHead>
              <TableHead className="text-slate-300 font-bold text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={6} className="h-32 text-center text-slate-500">Loading approved users...</TableCell></TableRow>
            ) : approvedUsers.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="h-32 text-center text-slate-500">No approved users found.</TableCell></TableRow>
            ) : (
              approvedUsers.map((user) => (
                <TableRow key={user.id} className="border-slate-800 hover:bg-slate-800/30 transition-colors">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500 font-bold shrink-0">
                        {user.profiles?.full_name?.charAt(0) || 'U'}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-slate-200 truncate">{user.profiles?.full_name || 'Anonymous'}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-slate-400">{user.profiles?.email}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <ShieldPlus className="w-4 h-4 text-blue-500" />
                      <span className="capitalize text-slate-300 text-sm">{user.role}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <StatusChip status="Approved" />
                  </TableCell>
                  <TableCell className="text-slate-400 text-sm">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5" />
                      {user.verified_at ? format(new Date(user.verified_at), 'MMM dd, yyyy') : 'Recently'}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" className="text-slate-500 hover:text-white">
                      <MoreVertical className="w-5 h-5" />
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
