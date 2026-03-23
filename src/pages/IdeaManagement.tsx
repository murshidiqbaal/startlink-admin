import React, { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Idea } from '@/types/database';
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
  Lightbulb, 
  Search,
  Filter,
  MoreVertical,
  CheckCircle2,
  XCircle,
  AlertCircle,
  TrendingUp
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';

export const IdeaManagement = () => {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchIdeas = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('ideas')
        .select(`
          *,
          profiles (
            id,
            full_name
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setIdeas(data as any[]);
    } catch (err: any) {
      toast.error('Failed to fetch ideas: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIdeas();
  }, []);

  const getStatusColor = (status: string | null) => {
    switch (status?.toLowerCase()) {
      case 'active': return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
      case 'under review': return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      case 'rejected': return 'bg-rose-500/10 text-rose-500 border-rose-500/20';
      default: return 'bg-slate-500/10 text-slate-500 border-slate-500/20';
    }
  };

  const filteredIdeas = ideas.filter(idea => 
    idea.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    idea.profiles?.full_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Idea Moderation</h1>
          <p className="text-slate-400 mt-1">Review and manage startup ideas submitted to the platform.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <Input 
              placeholder="Search ideas or authors..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-[250px] bg-slate-900 border-slate-800 focus:ring-blue-500"
            />
          </div>
          <Button variant="outline" className="border-slate-800 bg-slate-900 hover:bg-slate-800 gap-2">
            <Filter className="w-4 h-4" />
            Filter
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl">
           <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold mb-1">Total Ideas</p>
           <p className="text-2xl font-bold text-white">{ideas.length}</p>
        </div>
        <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl">
           <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold mb-1">Under Review</p>
           <p className="text-2xl font-bold text-amber-500">
             {ideas.filter(i => i.status?.toLowerCase() === 'under review').length}
           </p>
        </div>
        <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl">
           <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold mb-1">Active</p>
           <p className="text-2xl font-bold text-emerald-500">
             {ideas.filter(i => i.status?.toLowerCase() === 'active').length}
           </p>
        </div>
        <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl">
           <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold mb-1">Boosted</p>
           <p className="text-2xl font-bold text-blue-500">
             {ideas.filter(i => i.boost_score && i.boost_score > 0).length}
           </p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/50 backdrop-blur-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-900/80">
            <TableRow className="border-slate-800 hover:bg-transparent">
              <TableHead className="text-slate-300 font-bold">Idea</TableHead>
              <TableHead className="text-slate-300 font-bold">Author</TableHead>
              <TableHead className="text-slate-300 font-bold">Industry</TableHead>
              <TableHead className="text-slate-300 font-bold">Status</TableHead>
              <TableHead className="text-slate-300 font-bold">Quality</TableHead>
              <TableHead className="text-slate-300 font-bold text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={6} className="h-32 text-center text-slate-500">Loading ideas...</TableCell></TableRow>
            ) : filteredIdeas.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="h-32 text-center text-slate-500">No ideas found.</TableCell></TableRow>
            ) : (
              filteredIdeas.map((idea) => (
                <TableRow key={idea.id} className="border-slate-800 hover:bg-slate-800/30 transition-colors">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-blue-500/10 text-blue-500">
                        <Lightbulb className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-slate-200 truncate">{idea.title}</p>
                        <p className="text-xs text-slate-500 truncate max-w-[200px]">{idea.description || 'No description'}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-slate-300 text-sm">
                    {idea.profiles?.full_name || 'Anonymous'}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="bg-slate-800/50 border-slate-700 text-slate-300 capitalize">
                      {idea.industry || 'N/A'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={getStatusColor(idea.status)}>
                      {idea.status || 'Draft'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="w-12 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-blue-500 rounded-full" 
                          style={{ width: `${(idea.ai_quality_score || 0) * 10}%` }}
                        />
                      </div>
                      <span className="text-xs font-medium text-slate-400">{idea.ai_quality_score || 0}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                       <Button variant="ghost" size="icon" className="h-8 w-8 text-emerald-500 hover:text-emerald-400 hover:bg-emerald-500/10">
                         <CheckCircle2 className="w-4 h-4" />
                       </Button>
                       <Button variant="ghost" size="icon" className="h-8 w-8 text-rose-500 hover:text-rose-400 hover:bg-rose-500/10">
                         <XCircle className="w-4 h-4" />
                       </Button>
                       <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500">
                         <MoreVertical className="w-4 h-4" />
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
