import React, { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { UserBadge } from '@/types/database';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { format } from 'date-fns';
import { 
  ShieldCheck, 
  Search,
  Award,
  Calendar,
  Filter,
  Users
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export const BadgeManagement = () => {
  const [badges, setBadges] = useState<UserBadge[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBadges = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('user_badges')
        .select(`
          *,
          profiles (
            id,
            full_name,
            email
          )
        `)
        .order('awarded_at', { ascending: false });

      if (error) throw error;
      setBadges(data as any[]);
    } catch (err: any) {
      toast.error('Failed to fetch badges: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBadges();
  }, []);

  const getBadgeLabel = (key: string) => {
    return key.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Badge Management</h1>
          <p className="text-slate-400 mt-1">Manage and track all awarded user badges.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <Input 
              placeholder="Search by user or badge..." 
              className="pl-10 w-[250px] bg-slate-900 border-slate-800 focus:ring-blue-500"
            />
          </div>
          <Button variant="outline" className="border-slate-800 bg-slate-900 hover:bg-slate-800 gap-2">
            <Filter className="w-4 h-4" />
            Filter
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
         <div className="p-6 bg-slate-900 border border-slate-800 rounded-xl flex items-center gap-4">
           <div className="p-3 rounded-lg bg-blue-500/10 text-blue-500">
             <Award className="w-6 h-6" />
           </div>
           <div>
             <p className="text-sm text-slate-400">Total Badges</p>
             <p className="text-2xl font-bold text-white">{badges.length}</p>
           </div>
         </div>
         <div className="p-6 bg-slate-900 border border-slate-800 rounded-xl flex items-center gap-4">
           <div className="p-3 rounded-lg bg-emerald-500/10 text-emerald-500">
             <ShieldCheck className="w-6 h-6" />
           </div>
           <div>
             <p className="text-sm text-slate-400">Verified Badges</p>
             <p className="text-2xl font-bold text-white">
                {badges.filter(b => b.badge_key.startsWith('verified_')).length}
             </p>
           </div>
         </div>
         <div className="p-6 bg-slate-900 border border-slate-800 rounded-xl flex items-center gap-4">
           <div className="p-3 rounded-lg bg-purple-500/10 text-purple-500">
             <Users className="w-6 h-6" />
           </div>
           <div>
             <p className="text-sm text-slate-400">Unique Recipients</p>
             <p className="text-2xl font-bold text-white">
                {new Set(badges.map(b => b.profile_id)).size}
             </p>
           </div>
         </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/50 backdrop-blur-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-900/80">
            <TableRow className="border-slate-800 hover:bg-transparent">
              <TableHead className="text-slate-300 font-bold">Recipient</TableHead>
              <TableHead className="text-slate-300 font-bold">Badge Type</TableHead>
              <TableHead className="text-slate-300 font-bold">Awarded On</TableHead>
              <TableHead className="text-slate-300 font-bold text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={4} className="h-32 text-center text-slate-500">Loading badges...</TableCell></TableRow>
            ) : badges.length === 0 ? (
              <TableRow><TableCell colSpan={4} className="h-32 text-center text-slate-500">No badges awarded yet.</TableCell></TableRow>
            ) : (
              badges.map((badge) => (
                <TableRow key={badge.id} className="border-slate-800 hover:bg-slate-800/30 transition-colors">
                  <TableCell>
                      <div className="min-w-0">
                        <p className="font-medium text-slate-200 truncate">{badge.profiles?.full_name || 'Anonymous'}</p>
                        <p className="text-xs text-slate-500 truncate">{badge.profiles?.email}</p>
                      </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-500" />
                      <span className="capitalize text-slate-300 text-sm">
                         {badge.badge_label}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-slate-400 text-sm">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5" />
                      {format(new Date(badge.awarded_at), 'MMM dd, yyyy')}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" className="text-rose-500 hover:text-rose-400">
                      Revoke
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
