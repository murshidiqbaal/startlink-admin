import { useAuth } from "@/hooks/useAuth";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import OverviewPage from "./OverviewPage";
import LoginPage from "./LoginPage";

export default function Index() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="h-8 w-8 rounded-lg bg-primary/20 animate-pulse" />
      </div>
    );
  }

  if (!user) return <LoginPage />;

  return (
    <DashboardLayout>
      <OverviewPage />
    </DashboardLayout>
  );
}
