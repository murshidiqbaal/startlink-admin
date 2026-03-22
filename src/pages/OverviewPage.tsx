import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Users, Lightbulb, ShieldCheck, Rocket } from "lucide-react";
import { KpiCard } from "@/components/dashboard/KpiCard";
import { CardSkeleton } from "@/components/dashboard/LoadingSkeleton";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { format, subDays } from "date-fns";

export default function OverviewPage() {
  const { data: profileCount, isLoading: loadingProfiles } = useQuery({
    queryKey: ["profiles-count"],
    queryFn: async () => {
      const { count } = await supabase.from("profiles").select("*", { count: "exact", head: true });
      return count ?? 0;
    },
  });

  const { data: ideaCount, isLoading: loadingIdeas } = useQuery({
    queryKey: ["ideas-count"],
    queryFn: async () => {
      const { count } = await supabase.from("ideas").select("*", { count: "exact", head: true });
      return count ?? 0;
    },
  });

  const { data: pendingCount, isLoading: loadingVerifications } = useQuery({
    queryKey: ["pending-verifications"],
    queryFn: async () => {
      const { count } = await supabase.from("user_verifications").select("*", { count: "exact", head: true }).eq("status", "Pending");
      return count ?? 0;
    },
  });

  const { data: boostedCount, isLoading: loadingBoosted } = useQuery({
    queryKey: ["boosted-count"],
    queryFn: async () => {
      const { count } = await supabase.from("ideas").select("*", { count: "exact", head: true }).eq("is_boosted", true);
      return count ?? 0;
    },
  });

  const { data: recentIdeas } = useQuery({
    queryKey: ["recent-ideas"],
    queryFn: async () => {
      const { data } = await supabase.from("ideas").select("id, title, created_at, status").order("created_at", { ascending: false }).limit(5);
      return data ?? [];
    },
  });

  const { data: recentProfiles } = useQuery({
    queryKey: ["recent-profiles"],
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("id, full_name, role, created_at").order("created_at", { ascending: false }).limit(5);
      return data ?? [];
    },
  });

  // Generate chart data (last 30 days)
  const { data: chartData } = useQuery({
    queryKey: ["ideas-chart"],
    queryFn: async () => {
      const thirtyDaysAgo = subDays(new Date(), 30).toISOString();
      const { data } = await supabase.from("ideas").select("created_at").gte("created_at", thirtyDaysAgo);
      
      const days: Record<string, number> = {};
      for (let i = 29; i >= 0; i--) {
        const d = format(subDays(new Date(), i), "MMM dd");
        days[d] = 0;
      }
      data?.forEach((item) => {
        const d = format(new Date(item.created_at), "MMM dd");
        if (days[d] !== undefined) days[d]++;
      });
      return Object.entries(days).map(([date, count]) => ({ date, count }));
    },
  });

  const isLoading = loadingProfiles || loadingIdeas || loadingVerifications || loadingBoosted;

  return (
    <div className="space-y-6 max-w-7xl">
      <div>
        <h2 className="text-lg font-semibold text-foreground">Overview</h2>
        <p className="text-sm text-muted-foreground">Your StartLink ecosystem at a glance</p>
      </div>

      {/* KPI Cards */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <CardSkeleton key={i} />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard title="Total Users" value={profileCount ?? 0} icon={Users} gradient="kpi-gradient-1" delay={0} />
          <KpiCard title="Total Ideas" value={ideaCount ?? 0} icon={Lightbulb} gradient="kpi-gradient-2" delay={80} />
          <KpiCard title="Pending Verifications" value={pendingCount ?? 0} icon={ShieldCheck} gradient="kpi-gradient-3" delay={160} />
          <KpiCard title="Active Boosts" value={boostedCount ?? 0} icon={Rocket} gradient="kpi-gradient-4" delay={240} />
        </div>
      )}

      {/* Chart */}
      <div className="glass-card p-5 opacity-0 animate-fade-in" style={{ animationDelay: "300ms" }}>
        <h3 className="text-sm font-medium text-foreground mb-4">New Ideas — Last 30 Days</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData ?? []}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(228 10% 18%)" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11, fill: "hsl(220 10% 55%)" }}
                tickLine={false}
                axisLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={{ fontSize: 11, fill: "hsl(220 10% 55%)" }}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(228 12% 14%)",
                  border: "1px solid hsl(228 10% 20%)",
                  borderRadius: "8px",
                  fontSize: 12,
                  color: "hsl(220 20% 92%)",
                }}
              />
              <Line
                type="monotone"
                dataKey="count"
                stroke="hsl(224 76% 58%)"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, fill: "hsl(224 76% 58%)" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="glass-card p-5 opacity-0 animate-fade-in" style={{ animationDelay: "400ms" }}>
          <h3 className="text-sm font-medium text-foreground mb-3">Recent Ideas</h3>
          <div className="space-y-3">
            {recentIdeas?.length ? recentIdeas.map((idea) => (
              <div key={idea.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <div>
                  <p className="text-sm text-foreground">{idea.title}</p>
                  <p className="text-[11px] text-muted-foreground">{format(new Date(idea.created_at), "MMM dd, yyyy")}</p>
                </div>
                <StatusBadge status={idea.status ?? "Active"} />
              </div>
            )) : (
              <p className="text-sm text-muted-foreground py-4 text-center">No ideas yet</p>
            )}
          </div>
        </div>

        <div className="glass-card p-5 opacity-0 animate-fade-in" style={{ animationDelay: "480ms" }}>
          <h3 className="text-sm font-medium text-foreground mb-3">Recent Signups</h3>
          <div className="space-y-3">
            {recentProfiles?.length ? recentProfiles.map((profile) => (
              <div key={profile.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-primary/15 flex items-center justify-center">
                    <span className="text-xs font-medium text-primary">{profile.full_name?.charAt(0) ?? "?"}</span>
                  </div>
                  <div>
                    <p className="text-sm text-foreground">{profile.full_name}</p>
                    <p className="text-[11px] text-muted-foreground">{profile.role}</p>
                  </div>
                </div>
                <p className="text-[11px] text-muted-foreground">{format(new Date(profile.created_at), "MMM dd")}</p>
              </div>
            )) : (
              <p className="text-sm text-muted-foreground py-4 text-center">No users yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
