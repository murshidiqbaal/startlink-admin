import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { TableSkeleton } from "@/components/dashboard/LoadingSkeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Pencil } from "lucide-react";

export default function UsersPage() {
  const queryClient = useQueryClient();
  const [editUser, setEditUser] = useState<{ profileId: string; currentScore: number } | null>(null);
  const [newScore, setNewScore] = useState("");

  const { data: profiles, isLoading } = useQuery({
    queryKey: ["profiles"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*, user_trust_scores(trust_score)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const updateScoreMutation = useMutation({
    mutationFn: async ({ profileId, score }: { profileId: string; score: number }) => {
      // Upsert trust score
      const { data: existing } = await supabase
        .from("user_trust_scores")
        .select("id")
        .eq("profile_id", profileId)
        .maybeSingle();

      if (existing) {
        const { error } = await supabase
          .from("user_trust_scores")
          .update({ trust_score: score })
          .eq("profile_id", profileId);
        if (error) throw error;
      } else {
        // Need insert policy - for now just update
        toast.error("Trust score record not found for this user");
        return;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profiles"] });
      setEditUser(null);
      setNewScore("");
      toast.success("Trust score updated");
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Update failed"),
  });

  return (
    <div className="space-y-6 max-w-7xl">
      <div>
        <h2 className="text-lg font-semibold text-foreground">User Management</h2>
        <p className="text-sm text-muted-foreground">View and manage platform users</p>
      </div>

      <div className="glass-card overflow-hidden opacity-0 animate-fade-in">
        {isLoading ? (
          <div className="p-5"><TableSkeleton rows={6} cols={5} /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {["User", "Role", "Bio", "Trust Score", ""].map((h) => (
                    <th key={h} className="text-left px-5 py-3 text-[11px] uppercase tracking-wider text-muted-foreground font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {profiles?.length ? profiles.map((profile) => {
                  const trustScore = profile.user_trust_scores?.[0]?.trust_score ?? "—";
                  return (
                    <tr key={profile.id} className="border-b border-border/50 hover:bg-secondary/30 transition-colors duration-150">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-primary/15 flex items-center justify-center shrink-0">
                            <span className="text-xs font-medium text-primary">{profile.full_name?.charAt(0) ?? "?"}</span>
                          </div>
                          <span className="text-foreground font-medium">{profile.full_name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] bg-secondary text-muted-foreground">{profile.role}</span>
                      </td>
                      <td className="px-5 py-3.5 text-muted-foreground max-w-xs">
                        <p className="line-clamp-1">{profile.bio || "—"}</p>
                      </td>
                      <td className="px-5 py-3.5 tabular-nums text-foreground font-medium">{trustScore}</td>
                      <td className="px-5 py-3.5">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8"
                          onClick={() => {
                            setEditUser({ profileId: profile.id, currentScore: typeof trustScore === "number" ? trustScore : 50 });
                            setNewScore(String(typeof trustScore === "number" ? trustScore : 50));
                          }}
                        >
                          <Pencil className="h-3.5 w-3.5 mr-1" /> Edit Score
                        </Button>
                      </td>
                    </tr>
                  );
                }) : (
                  <tr>
                    <td colSpan={5} className="px-5 py-12 text-center text-muted-foreground">No users found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Trust Score Modal */}
      <Dialog open={!!editUser} onOpenChange={() => { setEditUser(null); setNewScore(""); }}>
        <DialogContent className="bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-foreground">Adjust Trust Score</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <label className="text-[13px] text-muted-foreground">New score (0–100)</label>
            <Input
              type="number"
              min={0}
              max={100}
              value={newScore}
              onChange={(e) => setNewScore(e.target.value)}
              className="bg-secondary/50 border-border"
            />
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setEditUser(null)}>Cancel</Button>
            <Button
              onClick={() => editUser && updateScoreMutation.mutate({ profileId: editUser.profileId, score: Number(newScore) })}
              disabled={updateScoreMutation.isPending}
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
