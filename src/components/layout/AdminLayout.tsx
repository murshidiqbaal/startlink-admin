import React from 'react';
import { Sidebar } from './Sidebar';

interface AdminLayoutProps {
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden font-sans">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-16 border-b border-slate-800 bg-slate-900/50 backdrop-blur-md flex items-center justify-between px-8 shrink-0">
          <div className="flex items-center gap-4 text-sm font-medium text-slate-400">
            <span>Admin</span>
            <span>/</span>
            <span className="text-white capitalize">{window.location.pathname.replace('/', '') || 'Dashboard'}</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3 bg-slate-800/50 px-3 py-1.5 rounded-full border border-slate-700">
              <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-[10px] font-bold">JD</div>
              <span className="text-sm font-medium">John Doe</span>
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-8 relative scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
          {children}
        </main>
      </div>
    </div>
  );
};
