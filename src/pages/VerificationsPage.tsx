import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { TableSkeleton } from "@/components/dashboard/LoadingSkeleton";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Check, X } from "lucide-react";

export default function VerificationsPage() {
  const queryClient = useQueryClient();
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const { data: verifications, isLoading } = useQuery({
    queryKey: ["verifications"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_verifications")
        .select("*, profiles(full_name, role)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const approveMutation = useMutation({
    mutationFn: async (verification: { id: string; profile_id: string }) => {
      const { error: updateError } = await supabase
        .from("user_verifications")
        .update({ status: "Approved", verified_at: new Date().toISOString() })
        .eq("id", verification.id);
      if (updateError) throw updateError;

      const { error: badgeError } = await supabase
        .from("user_badges")
        .insert({ profile_id: verification.profile_id, badge_key: "profile_verified" });
      if (badgeError) throw badgeError;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["verifications"] });
      queryClient.invalidateQueries({ queryKey: ["pending-verifications"] });
      toast.success("Verification approved");
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Failed to approve"),
  });

  const rejectMutation = useMutation({
    mutationFn: async ({ id, reason }: { id: string; reason: string }) => {
      const { error } = await supabase
        .from("user_verifications")
        .update({ status: "Rejected", metadata: { rejection_reason: reason } })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["verifications"] });
      queryClient.invalidateQueries({ queryKey: ["pending-verifications"] });
      setRejectId(null);
      setRejectReason("");
      toast.success("Verification rejected");
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Failed to reject"),
  });

  return (
    <div className="space-y-6 max-w-7xl">
      <div>
        <h2 className="text-lg font-semibold text-foreground">Verification Center</h2>
        <p className="text-sm text-muted-foreground">Review and manage user verification requests</p>
      </div>

      <div className="glass-card overflow-hidden opacity-0 animate-fade-in">
        {isLoading ? (
          <div className="p-5"><TableSkeleton rows={6} cols={5} /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left px-5 py-3 text-[11px] uppercase tracking-wider text-muted-foreground font-medium">User</th>
                  <th className="text-left px-5 py-3 text-[11px] uppercase tracking-wider text-muted-foreground font-medium">Role</th>
                  <th className="text-left px-5 py-3 text-[11px] uppercase tracking-wider text-muted-foreground font-medium">Type</th>
                  <th className="text-left px-5 py-3 text-[11px] uppercase tracking-wider text-muted-foreground font-medium">Status</th>
                  <th className="text-right px-5 py-3 text-[11px] uppercase tracking-wider text-muted-foreground font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {verifications?.length ? verifications.map((v) => (
                  <tr key={v.id} className="border-b border-border/50 hover:bg-secondary/30 transition-colors duration-150">
                    <td className="px-5 py-3.5 text-foreground font-medium">
                      {v.profiles?.full_name ?? "Unknown"}
                    </td>
                    <td className="px-5 py-3.5 text-muted-foreground">{v.role}</td>
                    <td className="px-5 py-3.5 text-muted-foreground">{v.verification_type}</td>
                    <td className="px-5 py-3.5"><StatusBadge status={v.status ?? "Pending"} /></td>
                    <td className="px-5 py-3.5 text-right">
                      {v.status === "Pending" && (
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 px-3 text-success hover:bg-success/10 hover:text-success"
                            onClick={() => approveMutation.mutate({ id: v.id, profile_id: v.profile_id })}
                            disabled={approveMutation.isPending}
                          >
                            <Check className="h-4 w-4 mr-1" /> Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 px-3 text-destructive hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => setRejectId(v.id)}
                          >
                            <X className="h-4 w-4 mr-1" /> Reject
                          </Button>
                        </div>
                      )}
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={5} className="px-5 py-12 text-center text-muted-foreground">
                      No verification requests found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Reject Modal */}
      <Dialog open={!!rejectId} onOpenChange={() => { setRejectId(null); setRejectReason(""); }}>
        <DialogContent className="bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-foreground">Reject Verification</DialogTitle>
          </DialogHeader>
          <Textarea
            placeholder="Reason for rejection..."
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            className="bg-secondary/50 border-border min-h-[100px]"
          />
          <DialogFooter>
            <Button variant="ghost" onClick={() => { setRejectId(null); setRejectReason(""); }}>Cancel</Button>
            <Button
              variant="destructive"
              onClick={() => rejectId && rejectMutation.mutate({ id: rejectId, reason: rejectReason })}
              disabled={rejectMutation.isPending || !rejectReason.trim()}
            >
              Reject
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
