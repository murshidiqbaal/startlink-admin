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
import { Button } from '@/components/ui/button';
import { StatusChip } from '@/components/common/StatusChip';
import { format } from 'date-fns';
import { 
  CheckCircle2, 
  XCircle, 
  ExternalLink,
  Loader2,
  AlertCircle
} from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export const VerificationRequests = () => {
  const { verifications, loading, error, approveRequest, rejectRequest } = useVerification();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
        <p className="text-slate-400 animate-pulse">Fetching verification requests...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4 text-rose-500">
        <AlertCircle className="w-12 h-12" />
        <h2 className="text-xl font-bold">Error Loading Data</h2>
        <p className="text-slate-400">{error}</p>
      </div>
    );
  }

  const pendingRequests = verifications.filter(v => v.status === 'Pending');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Verification Requests</h1>
          <p className="text-slate-400 mt-1">Review and manage pending user verification requests.</p>
        </div>
        <div className="bg-blue-600/10 border border-blue-600/20 px-4 py-2 rounded-lg">
          <span className="text-sm font-medium text-blue-400">{pendingRequests.length} Pending Requests</span>
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/50 backdrop-blur-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-900">
            <TableRow className="border-slate-800 hover:bg-transparent">
              <TableHead className="text-slate-300 font-bold">User Name</TableHead>
              <TableHead className="text-slate-300 font-bold">Email</TableHead>
              <TableHead className="text-slate-300 font-bold">Role</TableHead>
              <TableHead className="text-slate-300 font-bold">Type</TableHead>
              <TableHead className="text-slate-300 font-bold">Status</TableHead>
              <TableHead className="text-slate-300 font-bold">Submitted Date</TableHead>
              <TableHead className="text-slate-300 font-bold text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pendingRequests.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-32 text-center text-slate-500">
                  No pending verification requests found.
                </TableCell>
              </TableRow>
            ) : (
              pendingRequests.map((request) => (
                <TableRow key={request.id} className="border-slate-800 hover:bg-slate-800/30 transition-colors">
                  <TableCell className="font-medium text-slate-200">
                    {request.profiles?.full_name || 'Anonymous User'}
                  </TableCell>
                  <TableCell className="text-slate-400">{request.profiles?.email}</TableCell>
                  <TableCell>
                    <span className="capitalize px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[11px] font-medium uppercase tracking-wider">
                      {request.role}
                    </span>
                  </TableCell>
                  <TableCell className="text-slate-400 text-sm">{request.verification_type}</TableCell>
                  <TableCell>
                    <StatusChip status={request.status} />
                  </TableCell>
                  <TableCell className="text-slate-400 text-sm whitespace-nowrap">
                    {format(new Date(request.created_at), 'MMM dd, yyyy p')}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                       <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-emerald-500 hover:text-emerald-400 hover:bg-emerald-500/10">
                            <CheckCircle2 className="h-5 w-5" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="bg-slate-900 border-slate-800 text-slate-100">
                          <AlertDialogHeader>
                            <AlertDialogTitle>Approve Verification?</AlertDialogTitle>
                            <AlertDialogDescription className="text-slate-400">
                              This will verify the user as a {request.role} and automatically award them the verified badge.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel className="bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-300">Cancel</AlertDialogCancel>
                            <AlertDialogAction 
                              onClick={() => approveRequest(request.id, request.profile_id, request.role)}
                              className="bg-emerald-600 hover:bg-emerald-500 text-white"
                            >
                              Approve
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>

                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-rose-500 hover:text-rose-400 hover:bg-rose-500/10">
                            <XCircle className="h-5 w-5" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="bg-slate-900 border-slate-800 text-slate-100">
                          <AlertDialogHeader>
                            <AlertDialogTitle>Reject Verification?</AlertDialogTitle>
                            <AlertDialogDescription className="text-slate-400">
                              Are you sure you want to reject this verification request? This action can be reversed by resetting the status to pending.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel className="bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-300">Cancel</AlertDialogCancel>
                            <AlertDialogAction 
                              onClick={() => rejectRequest(request.id)}
                              className="bg-rose-600 hover:bg-rose-500 text-white"
                            >
                              Reject
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>

                      <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-blue-400 hover:text-blue-300 hover:bg-blue-400/10">
                        <ExternalLink className="h-4 h-4" />
                      </Button>
                    </div>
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
