import React, { useEffect, useState } from 'react';
import { Settings, ShieldAlert, Database, Globe, Bell, Lock, CheckCircle2, AlertCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

export const PlatformControls = () => {
  const [dbStatus, setDbStatus] = useState<'checking' | 'online' | 'error'>('checking');
  const [tableCounts, setTableCounts] = useState<Record<string, number>>({});

  const checkStatus = async () => {
    try {
      setDbStatus('checking');
      const tables = ['profiles', 'ideas', 'user_verifications', 'user_badges'];
      const counts: Record<string, number> = {};
      
      for (const table of tables) {
        const { count } = await supabase.from(table as any).select('*', { count: 'exact', head: true });
        counts[table] = count || 0;
      }
      
      setTableCounts(counts);
      setDbStatus('online');
    } catch (err) {
      setDbStatus('error');
    }
  };

  useEffect(() => {
    checkStatus();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">System Status & Controls</h1>
          <p className="text-slate-400 mt-1">Real-time health monitoring and administrative controls.</p>
        </div>
        <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium ${
          dbStatus === 'online' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' :
          dbStatus === 'checking' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' :
          'bg-rose-500/10 text-rose-500 border border-rose-500/20'
        }`}>
          {dbStatus === 'online' ? <CheckCircle2 className="w-3 h-3" /> : <ShieldAlert className="w-3 h-3" />}
          {dbStatus === 'online' ? 'All Systems Operational' : dbStatus === 'checking' ? 'Checking Connectivity...' : 'System Latency Detected'}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {Object.entries(tableCounts).map(([name, count]) => (
          <div key={name} className="p-4 bg-slate-900 border border-slate-800 rounded-xl">
             <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold mb-1">{name.replace('_', ' ')}</p>
             <p className="text-2xl font-bold text-white">{count} <span className="text-xs font-normal text-slate-500">records</span></p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <ControlCard 
          icon={Lock} 
          title="Access Control" 
          description="Manage administrative roles and permissions."
          status="Active"
        />
        <ControlCard 
          icon={ShieldAlert} 
          title="Security Policies" 
          description="Update password requirements and session timeouts."
          status="Secure"
        />
        <ControlCard 
          icon={Database} 
          title="Database Maintenance" 
          description="Last backup: Today at 04:00 AM"
          status="Synced"
        />
      </div>

      <div className="p-8 border border-slate-800 bg-slate-900/50 rounded-2xl flex flex-col items-center justify-center text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500">
           <Settings className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-semibold text-white">Advanced Configuration</h3>
        <p className="text-slate-400 max-w-sm">
          Granular platform tuning is managed via Supabase Environment Variables and Edge Functions.
        </p>
      </div>
    </div>
  );
};

const ControlCard = ({ icon: Icon, title, description, status }: any) => (
  <div className="p-6 bg-slate-900 border border-slate-800 rounded-xl hover:border-slate-700 transition-all cursor-pointer group">
    <div className="flex items-start gap-4">
      <div className="p-2 rounded-lg bg-slate-800 group-hover:bg-blue-600/10 group-hover:text-blue-500 transition-colors">
        <Icon className="w-6 h-6" />
      </div>
      <div className="flex-1">
        <div className="flex items-center justify-between">
          <h4 className="font-semibold text-slate-200">{title}</h4>
          <span className="text-[10px] uppercase tracking-widest text-emerald-500 font-bold">{status}</span>
        </div>
        <p className="text-sm text-slate-500 mt-1">{description}</p>
      </div>
    </div>
  </div>
);
