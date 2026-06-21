import React from 'react';
import { motion } from 'motion/react';
import { 
  Users, 
  Settings, 
  LogOut, 
  Trophy, 
  FileText, 
  MessageSquare, 
  Lightbulb, 
  Gamepad2, 
  Sparkles,
  ShieldCheck,
  Zap,
  Globe
} from 'lucide-react';
import { Member } from '../types';

interface SidebarProps {
  user: Member;
  currentTheme: 'SPE Dark Mode' | 'SPE Cyber Blue';
  onThemeChange: (theme: 'SPE Dark Mode' | 'SPE Cyber Blue') => void;
  activeTab: string;
  onTabChange: (tab: string) => void;
  onLogout: () => void;
}

export default function Sidebar({
  user,
  currentTheme,
  onThemeChange,
  activeTab,
  onTabChange,
  onLogout
}: SidebarProps) {
  const isHead = user.role === 'Head';

  // Navigation Items matching the user request
  const headNavItems = [
    { id: 'Control Center', label: 'Global Campaign', icon: ShieldCheck },
    { id: 'All Members Profiles', label: 'Business Developers', icon: Users },
    { id: 'Arcade Simulator Settings', label: 'Arcade Config', icon: Settings },
    { id: 'AI Monthly Performance Reports', label: 'AI Score Ledger', icon: Trophy },
    { id: 'AI Engine Settings', label: 'AI Parameters', icon: Sparkles },
    { id: 'Suggestions Dashboard', label: 'Idea Incubator', icon: Lightbulb },
  ];

  const memberNavItems = [
    { id: 'My Dashboard & Profile', label: 'Dashboard & XP', icon: Trophy },
    { id: 'Active Tasks & Material', label: 'Tasks & Material', icon: FileText },
    { id: 'Strategic AI Consultation', label: 'AI Consultation', icon: MessageSquare },
    { id: 'The BD Arcade Game', label: 'Adaptive BD Arcade', icon: Gamepad2 },
    { id: 'Submit Idea', label: 'Idea Pitcher', icon: Lightbulb },
  ];

  const navItems = isHead ? headNavItems : memberNavItems;

  const isLight = currentTheme === 'SPE Cyber Blue';

  return (
    <div className={`w-80 h-full flex flex-col border-r transition-all duration-300 ${
      isLight ? 'bg-white border-slate-200 text-slate-800 shadow-xs' : 'bg-slate-900/40 backdrop-blur-md border-slate-800 text-slate-100'
    }`}>
      {/* Sidebar Header */}
      <div className={`p-6 border-b flex flex-col gap-2 ${isLight ? 'border-slate-200' : 'border-slate-800'}`}>
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-lg text-white shadow-md ${
            isLight ? 'bg-indigo-600 shadow-indigo-500/20' : 'bg-sky-600 shadow-sky-500/20'
          }`}>
            🔷
          </div>
          <div>
            <h1 className={`font-bold text-lg tracking-tight ${
              isLight ? 'text-indigo-900' : 'bg-gradient-to-r from-sky-400 to-cyan-400 bg-clip-text text-transparent'
            }`}>
              SPE Suez University
            </h1>
            <p className={`text-[11px] font-medium ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>BD Optimization Hub</p>
          </div>
        </div>
      </div>

      {/* User Quick Metrics Card */}
      <div className={`p-4 mx-4 mt-4 rounded-3xl border flex flex-col gap-3 transition-colors ${
        isLight ? 'bg-slate-50/80 border-slate-200/80' : 'bg-slate-950/60 border-slate-800/80'
      }`}>
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white shadow-sm text-sm ${
            isLight ? 'bg-gradient-to-tr from-indigo-500 to-indigo-700' : 'bg-gradient-to-tr from-sky-500 to-indigo-600'
          }`}>
            {user.name.slice(0, 2).toUpperCase()}
          </div>
          <div className="flex-1 overflow-hidden">
            <h4 className={`text-sm font-bold truncate ${isLight ? 'text-slate-900' : 'text-white'}`}>{user.name}</h4>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                user.role === 'Head' ? (isLight ? 'bg-rose-100 text-rose-700' : 'bg-rose-500/20 text-rose-400') :
                user.role === 'Leader' ? (isLight ? 'bg-amber-100 text-amber-800' : 'bg-amber-500/20 text-amber-400') : (isLight ? 'bg-emerald-100 text-emerald-800' : 'bg-emerald-500/20 text-emerald-400')
              }`}>
                {user.role}
              </span>
              <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold ${
                isLight ? 'bg-slate-200 text-slate-700' : 'bg-slate-800 text-slate-300'
              }`}>
                {user.rank}
              </span>
            </div>
          </div>
        </div>

        {/* User Stats Snapshot */}
        <div className={`border-t pt-2 flex items-center justify-between text-xs ${isLight ? 'border-slate-200/65' : 'border-slate-800/80'}`}>
          <div className="flex items-center gap-1 text-slate-400">
            <Zap className={`w-3.5 h-3.5 animate-pulse ${isLight ? 'text-indigo-600' : 'text-amber-400'}`} />
            <span className={isLight ? 'text-slate-500' : 'text-slate-400'}>Power Level:</span>
          </div>
          <span className={`font-black ${isLight ? 'text-indigo-700' : 'text-sky-400'}`}>{user.points} XP</span>
        </div>
      </div>

      {/* Navigation list */}
      <div className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        <p className="text-[10px] text-slate-400 px-3 uppercase tracking-widest font-black mb-3">Main Functions</p>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all group ${
                isActive 
                  ? (isLight ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/10 font-bold' : 'bg-sky-600 text-white shadow shadow-sky-500/10 font-bold') 
                  : (isLight ? 'text-slate-600 hover:bg-slate-100 hover:text-slate-900' : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200')
              }`}
            >
              <Icon className={`w-4 h-4 transition-transform group-hover:scale-110 ${
                isActive ? 'text-white' : (isLight ? 'text-slate-400 group-hover:text-indigo-600' : 'text-slate-400 group-hover:text-sky-400')
              }`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Theme Choice & Logout */}
      <div className={`p-4 border-t flex flex-col gap-3 ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/20 border-slate-800'}`}>
        <div>
          <label className="text-[10px] text-slate-400 font-black uppercase tracking-widest block mb-1.5 px-1.5 flex items-center gap-1">
            <Globe className="w-3 h-3 text-slate-400" /> Interface Style
          </label>
          <div className={`grid grid-cols-2 gap-1 p-1 rounded-xl border ${
            isLight ? 'bg-slate-200/50 border-slate-200/80' : 'bg-slate-950/60 border-slate-800/80'
          }`}>
            <button
              onClick={() => onThemeChange('SPE Dark Mode')}
              className={`text-[10px] py-1.5 rounded-lg font-bold transition-all ${
                currentTheme === 'SPE Dark Mode'
                  ? (isLight ? 'bg-indigo-600 text-white shadow-xs' : 'bg-sky-600 text-white shadow-xs')
                  : (isLight ? 'text-slate-600 hover:bg-slate-200 hover:text-slate-800' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40')
              }`}
            >
              Bento Space
            </button>
            <button
              onClick={() => onThemeChange('SPE Cyber Blue')}
              className={`text-[10px] py-1.5 rounded-lg font-bold transition-all ${
                currentTheme === 'SPE Cyber Blue'
                  ? (isLight ? 'bg-indigo-600 text-white shadow-xs' : 'bg-sky-600 text-white shadow-xs')
                  : (isLight ? 'text-slate-600 hover:bg-slate-200 hover:text-slate-800' : 'text-slate-404 hover:text-slate-200 hover:bg-slate-800/40')
              }`}
            >
              Bento Slate
            </button>
          </div>
        </div>

        <button
          onClick={onLogout}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all mt-1 border ${
            isLight 
              ? 'text-rose-600 hover:bg-rose-50 hover:text-rose-700 border-transparent hover:border-rose-100' 
              : 'text-rose-400 hover:bg-rose-950/10 hover:text-rose-300 border-transparent hover:border-rose-900/30'
          }`}
        >
          <LogOut className="w-4 h-4" />
          <span>Exit Account</span>
        </button>
      </div>
    </div>
  );
}
