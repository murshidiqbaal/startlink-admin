import React, { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useVerification } from '@/hooks/useVerification';
import { 
  Users, 
  UserCheck, 
  UserX, 
  Clock,
  TrendingUp,
  ShieldCheck,
  TrendingDown
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';

export const Dashboard = () => {
  const { verifications, loading: verificationLoading } = useVerification();
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalInvestors, setTotalInvestors] = useState(0);
  const [verifiedInvestors, setVerifiedInvestors] = useState(0);
  const [totalIdeas, setTotalIdeas] = useState(0);
  const [loadingExtras, setLoadingExtras] = useState(true);

  const fetchExtraStats = async () => {
    try {
      setLoadingExtras(true);
      
      // Fetch total users
      const { count: usersCount } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
      setTotalUsers(usersCount || 0);

      // Fetch investor counts
      const { data: investors } = await (supabase as any).from('investor_profiles').select('is_verified');
      if (investors) {
        setTotalInvestors(investors.length);
        setVerifiedInvestors((investors as any[]).filter(i => i.is_verified).length);
      }

      // Fetch ideas count
      const { count: ideasCount } = await supabase.from('ideas').select('*', { count: 'exact', head: true });
      setTotalIdeas(ideasCount || 0);

    } catch (err) {
      console.error('Error fetching extra stats:', err);
    } finally {
      setLoadingExtras(false);
    }
  };

  React.useEffect(() => {
    fetchExtraStats();
  }, []);

  const stats = [
    { 
      label: 'Verification Requests', 
      value: verifications.length, 
      icon: Clock, 
      color: 'bg-amber-500', 
    },
    { 
      label: 'Total Users', 
      value: totalUsers, 
      icon: Users, 
      color: 'bg-blue-500', 
    },
    { 
      label: 'Platform Ideas', 
      value: totalIdeas, 
      icon: ShieldCheck, 
      color: 'bg-indigo-500',
    },
    { 
      label: 'Approved Badges', 
      value: verifications.filter(v => v.status === 'Approved').length, 
      icon: UserCheck, 
      color: 'bg-emerald-500',
    },
  ];

  const chartData = [
    { name: 'Pending', value: verifications.filter(v => v.status === 'Pending').length, color: '#f59e0b' },
    { name: 'Approved', value: verifications.filter(v => v.status === 'Approved').length, color: '#10b981' },
    { name: 'Rejected', value: verifications.filter(v => v.status === 'Rejected').length, color: '#f43f5e' },
  ];

  const investorVerifyRate = totalInvestors > 0 ? Math.round((verifiedInvestors / totalInvestors) * 100) : 0;

  if (verificationLoading || loadingExtras) {
    return <div className="animate-pulse space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map(i => <div key={i} className="h-32 bg-slate-900 rounded-xl border border-slate-800" />)}
      </div>
      <div className="h-64 bg-slate-900 rounded-xl border border-slate-800" />
    </div>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
        <p className="text-slate-400 mt-1">Real-time overview of Startlink platform activities.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <Card key={stat.label} className="bg-slate-900 border-slate-800 hover:border-slate-700 transition-colors group">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className={cn("p-2 rounded-lg text-white", stat.color)}>
                  <stat.icon className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-4">
                <p className="text-sm font-medium text-slate-400">{stat.label}</p>
                <p className="text-3xl font-bold text-white mt-1">{stat.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-200">Verification Distribution</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  stroke="#64748b" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                />
                <YAxis 
                  stroke="#64748b" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                  allowDecimals={false}
                  tickFormatter={(value) => `${value}`}
                />
                <Tooltip 
                  cursor={{ fill: '#1e293b' }}
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
                />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} fillOpacity={0.8} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-200">Platform Health</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-300">Investor Verification</p>
                  <p className="text-xs text-slate-500">{investorVerifyRate}% of investors are verified.</p>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-medium text-slate-400">
                  <span>Verification Quality</span>
                  <span>{investorVerifyRate}%</span>
                </div>
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500" style={{ width: `${investorVerifyRate}%` }} />
                </div>
              </div>
              <p className="text-xs text-slate-500 italic">
                Platform is synced with live database. Verification rate reflects active investor profiles.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

const cn = (...inputs: any[]) => inputs.filter(Boolean).join(' ');
