import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/useAuth";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Dashboard } from "@/pages/Dashboard";
import { VerificationRequests } from "@/pages/VerificationRequests";
import { ApprovedUsers } from "@/pages/ApprovedUsers";
import { RejectedUsers } from "@/pages/RejectedUsers";
import { BadgeManagement } from "@/pages/BadgeManagement";
import { PlatformControls } from "@/pages/PlatformControls";
import { IdeaManagement } from "@/pages/IdeaManagement";
import { AllUsers } from "@/pages/AllUsers";
import LoginPage from "./pages/LoginPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="h-12 w-12 rounded-xl bg-blue-600/20 animate-pulse border border-blue-600/30" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  return <AdminLayout>{children}</AdminLayout>;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Sonner position="top-right" richColors closeButton />
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/ideas" element={<ProtectedRoute><IdeaManagement /></ProtectedRoute>} />
            <Route path="/users" element={<ProtectedRoute><AllUsers /></ProtectedRoute>} />
            <Route path="/verifications" element={<ProtectedRoute><VerificationRequests /></ProtectedRoute>} />
            <Route path="/approved" element={<ProtectedRoute><ApprovedUsers /></ProtectedRoute>} />
            <Route path="/rejected" element={<ProtectedRoute><RejectedUsers /></ProtectedRoute>} />
            <Route path="/badges" element={<ProtectedRoute><BadgeManagement /></ProtectedRoute>} />
            <Route path="/controls" element={<ProtectedRoute><PlatformControls /></ProtectedRoute>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;

