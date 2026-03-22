import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { TableSkeleton } from "@/components/dashboard/LoadingSkeleton";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { toast } from "sonner";
import { Eye, Rocket } from "lucide-react";
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer } from "recharts";
import type { Json } from "@/integrations/supabase/types";

function parseDnaScore(val: Json | null): number {
  if (!val || typeof val !== "object" || Array.isArray(val)) return 0;
  const obj = val as Record<string, Json | undefined>;
  return typeof obj.score === "number" ? obj.score : 0;
}

export default function IdeasPage() {
  const queryClient = useQueryClient();
  const [selectedIdea, setSelectedIdea] = useState<string | null>(null);

  const { data: ideas, isLoading } = useQuery({
    queryKey: ["ideas"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ideas")
        .select("*, profiles(full_name)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const { data: selectedDna } = useQuery({
    queryKey: ["idea-dna", selectedIdea],
    enabled: !!selectedIdea,
    queryFn: async () => {
      const { data } = await supabase
        .from("idea_dna")
        .select("*")
        .eq("idea_id", selectedIdea!)
        .maybeSingle();
      return data;
    },
  });

  const boostMutation = useMutation({
    mutationFn: async ({ id, is_boosted }: { id: string; is_boosted: boolean }) => {
      const { error } = await supabase.from("ideas").update({ is_boosted }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ideas"] });
      queryClient.invalidateQueries({ queryKey: ["boosted-count"] });
      toast.success("Boost updated");
    },
  });

  const selectedIdeaData = ideas?.find((i) => i.id === selectedIdea);

  const radarData = selectedDna
    ? [
        { subject: "Market", score: parseDnaScore(selectedDna.market) },
        { subject: "Risk", score: parseDnaScore(selectedDna.risk) },
        { subject: "Innovation", score: parseDnaScore(selectedDna.innovation) },
        { subject: "Revenue", score: parseDnaScore(selectedDna.revenue) },
      ]
    : [];

  return (
    <div className="space-y-6 max-w-7xl">
      <div>
        <h2 className="text-lg font-semibold text-foreground">Idea Management</h2>
        <p className="text-sm text-muted-foreground">Manage, boost, and analyze submitted ideas</p>
      </div>

      <div className="glass-card overflow-hidden opacity-0 animate-fade-in">
        {isLoading ? (
          <div className="p-5"><TableSkeleton rows={6} cols={6} /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {["Title", "Author", "Stage", "Tags", "Status", "Boost", ""].map((h) => (
                    <th key={h} className="text-left px-5 py-3 text-[11px] uppercase tracking-wider text-muted-foreground font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ideas?.length ? ideas.map((idea) => (
                  <tr key={idea.id} className="border-b border-border/50 hover:bg-secondary/30 transition-colors duration-150">
                    <td className="px-5 py-3.5">
                      <p className="text-foreground font-medium">{idea.title}</p>
                      <p className="text-[11px] text-muted-foreground line-clamp-1 max-w-xs">{idea.problem_statement}</p>
                    </td>
                    <td className="px-5 py-3.5 text-muted-foreground">{idea.profiles?.full_name ?? "—"}</td>
                    <td className="px-5 py-3.5 text-muted-foreground">{idea.current_stage}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex flex-wrap gap-1">
                        {idea.tags?.slice(0, 3).map((tag) => (
                          <span key={tag} className="px-2 py-0.5 rounded-full text-[10px] bg-secondary text-muted-foreground">{tag}</span>
                        ))}
                      </div>
                    </td>
                    <td className="px-5 py-3.5"><StatusBadge status={idea.status ?? "Active"} /></td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={idea.is_boosted ?? false}
                          onCheckedChange={(checked) => boostMutation.mutate({ id: idea.id, is_boosted: checked })}
                        />
                        {idea.is_boosted && <Rocket className="h-3.5 w-3.5 text-primary" />}
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <Button size="sm" variant="ghost" className="h-8" onClick={() => setSelectedIdea(idea.id)}>
                        <Eye className="h-4 w-4 mr-1" /> View
                      </Button>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={7} className="px-5 py-12 text-center text-muted-foreground">No ideas found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Side Panel */}
      <Sheet open={!!selectedIdea} onOpenChange={() => setSelectedIdea(null)}>
        <SheetContent className="bg-card border-border w-full sm:max-w-lg overflow-y-auto scrollbar-thin">
          <SheetHeader>
            <SheetTitle className="text-foreground">{selectedIdeaData?.title ?? "Idea Details"}</SheetTitle>
          </SheetHeader>
          {selectedIdeaData && (
            <div className="mt-6 space-y-6">
              <div className="space-y-4">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium mb-1">Problem</p>
                  <p className="text-sm text-foreground">{selectedIdeaData.problem_statement || "—"}</p>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium mb-1">Solution</p>
                  <p className="text-sm text-foreground">{selectedIdeaData.solution || "—"}</p>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium mb-1">Description</p>
                  <p className="text-sm text-foreground">{selectedIdeaData.description || "—"}</p>
                </div>
              </div>

              {/* DNA Radar */}
              {selectedDna ? (
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium mb-3">Idea DNA</p>
                  <div className="glass-card p-4">
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <RadarChart data={radarData}>
                          <PolarGrid stroke="hsl(228 10% 22%)" />
                          <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: "hsl(220 10% 55%)" }} />
                          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10, fill: "hsl(220 10% 40%)" }} />
                          <Radar name="Score" dataKey="score" stroke="hsl(224 76% 58%)" fill="hsl(224 76% 58%)" fillOpacity={0.2} />
                        </RadarChart>
                      </ResponsiveContainer>
                    </div>
                    <p className="text-center text-sm text-muted-foreground mt-2">
                      Overall Score: <span className="text-foreground font-semibold">{selectedDna.overall_score ?? 0}</span>/100
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">No DNA analysis available</p>
              )}
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
