import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  UserCheck, 
  Users, 
  UserPlus, 
  ShieldCheck, 
  Settings,
  LogOut,
  ChevronRight,
  UserX,
  Lightbulb
} from 'lucide-react';
import { cn } from "@/lib/utils";

const menuItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
  { icon: Lightbulb, label: 'Idea Moderation', path: '/ideas' },
  { icon: Users, label: 'User Directory', path: '/users' },
  { icon: UserPlus, label: 'Verification Requests', path: '/verifications' },
  { icon: UserCheck, label: 'Approved Users', path: '/approved' },
  { icon: UserX, label: 'Rejected Requests', path: '/rejected' },
  { icon: ShieldCheck, label: 'User Badges', path: '/badges' },
  { icon: Settings, label: 'Platform Controls', path: '/controls' },
];

export const Sidebar = () => {
  return (
    <div className="flex flex-col h-screen w-64 bg-slate-900 text-slate-300 border-r border-slate-800">
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
          <ShieldCheck className="text-white w-5 h-5" />
        </div>
        <span className="text-xl font-bold text-white tracking-tight">Startlink Admin</span>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-1">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => cn(
              "flex items-center justify-between px-3 py-2 rounded-md transition-all duration-200 group",
              isActive 
                ? "bg-blue-600/10 text-blue-400 border-l-4 border-blue-600" 
                : "hover:bg-slate-800 hover:text-white"
            )}
          >
            <div className="flex items-center gap-3">
              <item.icon className={cn("w-5 h-5", "group-hover:text-blue-400")} />
              <span className="font-medium">{item.label}</span>
            </div>
            <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800 mt-auto">
        <button className="flex items-center gap-3 px-3 py-2 w-full rounded-md hover:bg-slate-800 text-rose-400 transition-colors">
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
};
