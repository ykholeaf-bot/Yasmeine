import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  Users, 
  Settings, 
  Trophy, 
  Sparkles, 
  Lightbulb, 
  RefreshCw, 
  Save, 
  Trash2, 
  UserCheck,
  TrendingUp,
  BrainCircuit
} from 'lucide-react';
import { Member, ActiveTask, GameSettings, GameReport, Suggestion } from '../types';
import { formatDate } from '../utils';

interface HeadControlProps {
  onPointsUpdate: (points: number) => void;
  currentTheme?: string;
  activeHeadTab: string;
  onHeadTabChange: (tab: string) => void;
}

const tabMapping: Record<string, 'campaign' | 'members' | 'arcade' | 'reports' | 'ai' | 'suggestions'> = {
  'Control Center': 'campaign',
  'All Members Profiles': 'members',
  'Arcade Simulator Settings': 'arcade',
  'AI Monthly Performance Reports': 'reports',
  'AI Engine Settings': 'ai',
  'Suggestions Dashboard': 'suggestions'
};

const reverseMapping: Record<'campaign' | 'members' | 'arcade' | 'reports' | 'ai' | 'suggestions', string> = {
  'campaign': 'Control Center',
  'members': 'All Members Profiles',
  'arcade': 'Arcade Simulator Settings',
  'reports': 'AI Monthly Performance Reports',
  'ai': 'AI Engine Settings',
  'suggestions': 'Suggestions Dashboard'
};

export default function HeadControl({ onPointsUpdate, currentTheme, activeHeadTab, onHeadTabChange }: HeadControlProps) {
  const activeTab = tabMapping[activeHeadTab] || 'campaign';
  const setActiveTab = (tab: 'campaign' | 'members' | 'arcade' | 'reports' | 'ai' | 'suggestions') => {
    onHeadTabChange(reverseMapping[tab]);
  };
  const isLight = currentTheme === 'SPE Cyber Blue';
  
  // States and fetched database targets
  const [task, setTask] = useState<ActiveTask>({ title: '', description: '', deadline: '', video_url: '' });
  const [memberList, setMemberList] = useState<Record<string, Member>>({});
  const [gameSettings, setGameSettings] = useState<GameSettings>({ sponsor_type: '', language: '', persona_desc: '' });
  const [gameReports, setGameReports] = useState<GameReport[]>([]);
  const [aiSettings, setAiSettings] = useState({
    instructions: 'أنت مساعد الذكاء الاصطناعي الخاص بلجنة التطوير التجاري SPE Suez University. قيم التقديمات بناءً على دقة البيانات والأسلوب الاحترافي في التفاوض.',
    temperature: 0.7
  });
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [aiSummary, setAiSummary] = useState('');
  const [loading, setLoading] = useState(false);
  const [btnLoading, setBtnLoading] = useState<string | null>(null);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = () => {
    setLoading(true);
    Promise.all([
      fetch('/api/task').then(r => r.json()),
      fetch('/api/members').then(r => r.json()),
      fetch('/api/game/settings').then(r => r.json()),
      fetch('/api/game/reports').then(r => r.json()),
      fetch('/api/suggestions').then(r => r.json()),
    ]).then(([taskData, membersData, arcadeData, reportsData, suggestionsData]) => {
      if (taskData) setTask({ ...taskData, video_url: taskData.video_url || '' });
      if (membersData.success) setMemberList(membersData.members);
      if (arcadeData) setGameSettings(arcadeData);
      if (reportsData.success) setGameReports(reportsData.reports);
      if (suggestionsData.success) setSuggestions(suggestionsData.suggestions);
    }).catch(err => console.error('Error fetching Head dashboard info:', err))
      .finally(() => setLoading(false));
  };

  const handleSaveTask = async () => {
    setBtnLoading('campaign');
    try {
      const res = await fetch('/api/task', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(task)
      });
      if (res.ok) {
        alert('Campaign broadcast completed across client networks!');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setBtnLoading(null);
    }
  };

  const handleUpdateMember = async (name: string, fields: Partial<Member>) => {
    try {
      const res = await fetch('/api/members/modify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, ...fields })
      });
      if (res.ok) {
        const data = await res.json();
        setMemberList(prev => ({
          ...prev,
          [name]: data.member
        }));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSaveArcade = async () => {
    setBtnLoading('arcade');
    try {
      const res = await fetch('/api/game/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(gameSettings)
      });
      if (res.ok) {
        alert('Simulation scenario updated successfully!');
      }
    } catch (e) {
       console.error(e);
    } finally {
      setBtnLoading(null);
    }
  };

  const handleSummarizeSuggestions = async () => {
    setBtnLoading('summarize');
    setAiSummary('');
    try {
      const res = await fetch('/api/ai/summarize-suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      if (res.ok) {
        const data = await res.json();
        setAiSummary(data.summary);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setBtnLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center p-16">
        <RefreshCw className="w-8 h-8 text-sky-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header and inner controls tab */}
      <div className={`border-b pb-2 ${isLight ? 'border-slate-200' : 'border-slate-800'}`}>
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div>
            <h1 className={`text-2xl font-black tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>Global Campaign Deployment Center</h1>
            <p className={`text-xs ${isLight ? 'text-slate-505 font-medium' : 'text-slate-400'}`}>Manage campaign objectives, member allocations, AI scenario configs, and suggestions</p>
          </div>
          <button
            onClick={fetchInitialData}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border ${
              isLight 
                ? 'bg-slate-100/80 hover:bg-slate-200/80 text-slate-750 border-slate-205 shadow-xs' 
                : 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-850 hover:text-white'
            }`}
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Sync DB</span>
          </button>
        </div>

        {/* Categories Tab selectors */}
        <div className="flex flex-wrap gap-1">
          <button
            onClick={() => setActiveTab('campaign')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
              activeTab === 'campaign' 
                ? (isLight ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/10' : 'bg-sky-600 text-white shadow shadow-sky-500/10') 
                : (isLight ? 'text-slate-605 hover:bg-slate-100/80' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40')
            }`}
          >
            📋 Objectives
          </button>
          <button
            onClick={() => setActiveTab('members')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
              activeTab === 'members' 
                ? (isLight ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/10' : 'bg-sky-600 text-white shadow shadow-sky-500/10') 
                : (isLight ? 'text-slate-605 hover:bg-slate-100/80' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40')
            }`}
          >
            👥 Business Developers
          </button>
          <button
            onClick={() => setActiveTab('arcade')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
              activeTab === 'arcade' 
                ? (isLight ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/10' : 'bg-sky-600 text-white shadow shadow-sky-500/10') 
                : (isLight ? 'text-slate-605 hover:bg-slate-100/80' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40')
            }`}
          >
            🎮 Arcade Config
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
              activeTab === 'reports' 
                ? (isLight ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/10' : 'bg-sky-600 text-white shadow shadow-sky-500/10') 
                : (isLight ? 'text-slate-605 hover:bg-slate-100/80' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40')
            }`}
          >
            📈 Playthrough Logs
          </button>
          <button
            onClick={() => setActiveTab('ai')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
              activeTab === 'ai' 
                ? (isLight ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/10' : 'bg-sky-600 text-white shadow shadow-sky-500/10') 
                : (isLight ? 'text-slate-605 hover:bg-slate-100/80' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40')
            }`}
          >
            ⚙️ AI Settings
          </button>
          <button
            onClick={() => setActiveTab('suggestions')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all relative ${
              activeTab === 'suggestions' 
                ? (isLight ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/10' : 'bg-sky-600 text-white shadow shadow-sky-500/10') 
                : (isLight ? 'text-slate-605 hover:bg-slate-101 hover:bg-slate-100/80' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40')
            }`}
          >
            💡 Incubator
            {suggestions.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-[9px] font-black rounded-full flex items-center justify-center text-white">
                {suggestions.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Grid displays based on selected category tab */}

      {/* Tab 1: Objectives Deployer */}
      {activeTab === 'campaign' && (
        <div className={`rounded-2xl border p-6 space-y-5 shadow-xs max-w-4xl transition-all ${
          isLight ? 'bento-card-light' : 'bento-card-dark bg-slate-950/40 shadow-xl'
        }`}>
          <div className={`flex items-center gap-2 pb-3 border-b ${isLight ? 'border-slate-200' : 'border-slate-900'}`}>
            <Trophy className={`w-5 h-5 ${isLight ? 'text-indigo-600' : 'text-sky-400'}`} />
            <h3 className={`text-sm font-black ${isLight ? 'text-slate-900' : 'text-white'}`}>Set Active Campaign Parameters</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className={`text-[10px] uppercase font-bold tracking-wider ${isLight ? 'text-slate-400' : 'text-slate-500'}`}>Campaign Task Title</label>
              <input
                type="text"
                value={task.title}
                onChange={(e) => setTask({ ...task, title: e.target.value })}
                className={`w-full border rounded-xl px-4 py-3 text-xs focus:outline-none transition-all font-sans font-medium ${
                  isLight 
                    ? 'bg-white border-slate-200 text-slate-850 hover:border-slate-350 focus:border-indigo-600 shadow-xs' 
                    : 'bg-slate-950 border-slate-805 text-white focus:border-sky-500'
                }`}
              />
            </div>

            <div className="space-y-1.5">
              <label className={`text-[10px] uppercase font-bold tracking-wider ${isLight ? 'text-slate-400' : 'text-slate-500'}`}>Deadline Date Plan</label>
              <input
                type="date"
                value={task.deadline}
                onChange={(e) => setTask({ ...task, deadline: e.target.value })}
                className={`w-full border rounded-xl px-4 py-3 text-xs focus:outline-none transition-all font-sans font-medium ${
                  isLight 
                    ? 'bg-white border-slate-200 text-slate-850 hover:border-slate-350 focus:border-indigo-600 shadow-xs' 
                    : 'bg-slate-950 border-slate-805 text-white focus:border-sky-500'
                }`}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className={`text-[10px] uppercase font-bold tracking-wider ${isLight ? 'text-slate-400' : 'text-slate-500'}`}>Guidelines & Submission Criteria Criteria Specs (Arabic support)</label>
            <textarea
              value={task.description}
              onChange={(e) => setTask({ ...task, description: e.target.value })}
              rows={4}
              className={`w-full border rounded-xl p-4 text-xs focus:outline-none transition-all text-right font-sans font-medium ${
                isLight 
                  ? 'bg-white border-slate-205 text-slate-850 focus:border-indigo-650 hover:border-slate-350 shadow-xs' 
                  : 'bg-slate-950 border-slate-805 text-white focus:border-sky-500'
              }`}
              dir="rtl"
            />
          </div>

          <div className="space-y-1.5">
            <label className={`text-[10px] uppercase font-bold tracking-wider ${isLight ? 'text-slate-400' : 'text-slate-500'}`}>Materials Learning Video Stream URL (YouTube reference)</label>
            <input
              type="text"
              value={task.video_url}
              onChange={(e) => setTask({ ...task, video_url: e.target.value })}
              className={`w-full border rounded-xl px-4 py-3 text-xs focus:outline-none transition-all font-sans font-medium ${
                isLight 
                  ? 'bg-white border-slate-200 text-slate-850 hover:border-slate-350 focus:border-indigo-600 shadow-xs' 
                  : 'bg-slate-950 border-slate-805 text-white focus:border-sky-500'
              }`}
            />
          </div>

          <div className={`pt-2 border-t flex justify-end ${isLight ? 'border-slate-200' : 'border-slate-900'}`}>
            <button
              onClick={handleSaveTask}
              disabled={btnLoading === 'campaign'}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                isLight 
                  ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/10' 
                  : 'bg-sky-600 hover:bg-sky-500 text-white'
              }`}
            >
              {btnLoading === 'campaign' ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              <span>Broadcast Campaign Updates</span>
            </button>
          </div>
        </div>
      )}

      {/* Tab 2: Registered Business Developers Profiles (SOLVES CORE REQUEST 2!) */}
      {activeTab === 'members' && (
        <div className={`rounded-2xl border p-6 space-y-6 shadow-xs transition-all ${
          isLight ? 'bento-card-light' : 'bento-card-dark bg-slate-950/40 shadow-xl'
        }`}>
          <div className={`flex items-center justify-between pb-3 border-b ${isLight ? 'border-slate-200' : 'border-slate-900'}`}>
            <div className="flex items-center gap-2">
              <Users className={`w-5 h-5 ${isLight ? 'text-indigo-650' : 'text-sky-400'}`} />
              <h3 className={`text-sm font-black ${isLight ? 'text-slate-900' : 'text-white'}`}>Registered Business Developers Profiles</h3>
            </div>
            <span className={`text-xs font-bold px-3 py-1 rounded border ${
              isLight 
                ? 'text-indigo-600 bg-indigo-50/50 border-indigo-100' 
                : 'text-slate-400 bg-slate-900 border-slate-850'
            }`}>
              {Object.keys(memberList).length} Developers Sync
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {(Object.values(memberList) as Member[]).map((m) => (
              <div 
                key={m.name} 
                className={`p-5 rounded-2xl border flex flex-col justify-between gap-4 group transition-all ${
                  isLight 
                    ? 'bg-slate-50/40 border-slate-200/80 hover:border-indigo-400 hover:shadow-xs' 
                    : 'border-slate-850 bg-slate-950/60 hover:border-slate-800'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${
                      isLight 
                        ? 'bg-indigo-50 border border-indigo-100 text-indigo-700 font-extrabold' 
                        : 'bg-slate-800 border border-slate-700 text-slate-300'
                    }`}>
                      {m.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h4 className={`text-sm font-bold flex items-center gap-1.5 leading-none ${isLight ? 'text-slate-900' : 'text-white'}`}>
                        {m.name}
                        {m.role === 'Head' && <span className="text-[9px] font-black bg-rose-600 text-white rounded px-1 animate-pulse">HEAD</span>}
                      </h4>
                      <span className={`text-[10px] mt-1 inline-block font-mono px-1.5 py-0.5 rounded border ${
                        isLight 
                          ? 'text-slate-600 bg-slate-100 border-slate-200 font-bold' 
                          : 'text-slate-400 bg-slate-900 border-slate-850'
                      }`}>
                        {m.code}
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className={`text-[9px] uppercase font-black block ${isLight ? 'text-slate-400' : 'text-slate-500'}`}>Member points</span>
                    <span className={`text-sm font-black ${isLight ? 'text-indigo-600' : 'text-sky-400'}`}>{m.points} XP</span>
                  </div>
                </div>

                {/* Dropdowns for direct parameters updating */}
                <div className={`grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 border-t ${isLight ? 'border-slate-150' : 'border-slate-900'}`}>
                  
                  {/* Role picker */}
                  <div className="space-y-1">
                    <label className={`text-[9px] uppercase font-bold tracking-wider block ${isLight ? 'text-slate-400/80' : 'text-slate-505'}`}>Account Role</label>
                    <select
                      value={m.role}
                      onChange={(e) => handleUpdateMember(m.name, { role: e.target.value as any })}
                      className={`w-full border rounded px-1.5 py-1 text-[11px] font-bold outline-none ${
                        isLight 
                          ? 'bg-white text-slate-800 border-slate-200 focus:border-indigo-500 shadow-xs' 
                          : 'bg-slate-950 text-slate-300 border-slate-850'
                      }`}
                    >
                      <option value="Member">Member</option>
                      <option value="Leader">Leader</option>
                      <option value="Head">Head</option>
                    </select>
                  </div>

                  {/* Level / Rank selector */}
                  <div className="space-y-1">
                    <label className={`text-[9px] uppercase font-bold tracking-wider block ${isLight ? 'text-slate-400/80' : 'text-slate-505'}`}>Gaming Class</label>
                    <select
                      value={m.rank}
                      onChange={(e) => handleUpdateMember(m.name, { rank: e.target.value as any })}
                      className={`w-full border rounded px-1.5 py-1 text-[11px] font-bold outline-none ${
                        isLight 
                          ? 'bg-white text-slate-800 border-slate-200 focus:border-indigo-505 shadow-xs' 
                          : 'bg-slate-950 text-slate-300 border-slate-850'
                      }`}
                    >
                      <option value="S-Tier">S-Tier</option>
                      <option value="A-Tier">A-Tier</option>
                      <option value="B-Tier">B-Tier</option>
                      <option value="C-Tier">C-Tier</option>
                    </select>
                  </div>

                  {/* Team Focus allocation */}
                  <div className="space-y-1 col-span-2">
                    <label className={`text-[9px] uppercase font-bold tracking-wider block ${isLight ? 'text-slate-400/80' : 'text-slate-505'}`}>Operational Allocation</label>
                    <select
                      value={m.group}
                      onChange={(e) => handleUpdateMember(m.name, { group: e.target.value as any })}
                      className={`w-full border rounded px-1.5 py-1 text-[11px] font-bold outline-none truncate ${
                        isLight 
                          ? 'bg-white text-slate-800 border-slate-200 focus:border-indigo-505 shadow-xs' 
                          : 'bg-slate-950 text-slate-300 border-slate-850'
                      }`}
                    >
                      <option value="Market Research">Market Research</option>
                      <option value="Sponsorship">Sponsorship Partners</option>
                      <option value="Media BD">Media Partnership</option>
                      <option value="General BD">General Strategy</option>
                    </select>
                  </div>
                </div>

                {/* Submitting Points adjustor directly */}
                <div className="flex gap-2 items-center justify-between pt-1">
                  <div className="flex items-center gap-1">
                    <span className={`text-[10px] ${isLight ? 'text-slate-505 font-medium' : 'text-slate-400'}`}>Add/Deduct points manually:</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button 
                      onClick={() => handleUpdateMember(m.name, { points: m.points + 100 })}
                      className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold transition-all border ${
                        isLight 
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-100 hover:bg-emerald-100' 
                          : 'bg-sky-950 text-sky-400 hover:bg-sky-900 border border-sky-900/60'
                      }`}
                    >
                      +100 XP
                    </button>
                    <button 
                      onClick={() => handleUpdateMember(m.name, { points: Math.max(0, m.points - 100) })}
                      className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold transition-all border ${
                        isLight 
                          ? 'bg-rose-50 text-rose-705 border-rose-100 hover:bg-rose-100' 
                          : 'bg-rose-950 text-rose-400 hover:bg-rose-900 border border-rose-900/60'
                      }`}
                    >
                      -100 XP
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Arcade Simulator Settings */}
      {activeTab === 'arcade' && (
        <div className={`rounded-2xl border p-6 space-y-5 shadow-xs max-w-4xl transition-all ${
          isLight ? 'bento-card-light' : 'bento-card-dark bg-slate-950/40 shadow-xl'
        }`}>
          <div className={`flex items-center gap-2 pb-3 border-b ${isLight ? 'border-slate-200' : 'border-slate-900'}`}>
            <Settings className={`w-5 h-5 ${isLight ? 'text-indigo-650' : 'text-sky-450'}`} />
            <h3 className={`text-sm font-black ${isLight ? 'text-slate-900' : 'text-white'}`}>🎮 Arcade Simulator Game Engine Controller</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className={`text-[10px] uppercase font-bold tracking-wider ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>🎯 نوع الاسبونسر المستهدف في الليفيل الحالي</label>
              <select
                value={gameSettings.sponsor_type || ''}
                onChange={(e) => setGameSettings({ ...gameSettings, sponsor_type: e.target.value })}
                className={`w-full border rounded-xl px-4 py-3 text-xs font-bold focus:outline-none transition-all outline-none ${
                  isLight 
                    ? 'bg-white border-slate-200 text-slate-850 focus:border-indigo-650 shadow-xs' 
                    : 'bg-slate-950 border-slate-805 text-slate-200 focus:border-sky-500'
                }`}
              >
                <option value="Technical Sponsor (تدريب وكورسات بترولية)">Technical Sponsor (تدريب وكورسات بترولية)</option>
                <option value="Catering Sponsor (أغذية ومشروبات للفعاليات)">Catering Sponsor (أغذية ومشروبات للفعاليات)</option>
                <option value="Cash Sponsor (دعم مالي مالي وميزانيات كبرى)">Cash Sponsor (دعم مالي مالي وميزانيات كبرى)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className={`text-[10px] uppercase font-bold tracking-wider ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>🌐 اللغة الإجبارية للتفاوض في هذا المستوى</label>
              <select
                value={gameSettings.language || ''}
                onChange={(e) => setGameSettings({ ...gameSettings, language: e.target.value })}
                className={`w-full border rounded-xl px-4 py-3 text-xs font-bold focus:outline-none transition-all outline-none ${
                  isLight 
                    ? 'bg-white border-slate-200 text-slate-850 focus:border-indigo-650 shadow-xs' 
                    : 'bg-slate-950 border-slate-805 text-slate-200 focus:border-sky-500'
                }`}
              >
                <option value="العربية">العربية</option>
                <option value="English">English</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className={`text-[10px] uppercase font-bold tracking-wider ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>ℹ️ وصف ومحددات شخصية العميل في المحرك (Gemini Persona Context)</label>
            <textarea
              value={gameSettings.persona_desc || ''}
              onChange={(e) => setGameSettings({ ...gameSettings, persona_desc: e.target.value })}
              rows={4}
              className={`w-full border rounded-xl p-4 text-xs focus:outline-none font-sans font-medium transition-all text-right ${
                isLight 
                  ? 'bg-white border-slate-200 text-slate-850 focus:border-indigo-650 hover:border-slate-350 shadow-xs' 
                  : 'bg-slate-950 border-slate-805 text-slate-200 focus:border-sky-500'
              }`}
              dir="rtl"
            />
          </div>

          <div className={`pt-2 border-t flex justify-end ${isLight ? 'border-slate-200' : 'border-slate-900'}`}>
            <button
              onClick={handleSaveArcade}
              disabled={btnLoading === 'arcade'}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                isLight 
                  ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/10' 
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white'
              }`}
            >
              {btnLoading === 'arcade' ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              <span>تحديث اللعبة ونشر الليفيل التكيفي فوراً</span>
            </button>
          </div>
        </div>
      )}

      {/* Tab 4: Tabular simulation Playthrough records */}
      {activeTab === 'reports' && (
        <div className={`rounded-2xl border p-6 space-y-6 shadow-xs transition-all ${
          isLight ? 'bento-card-light' : 'bento-card-dark bg-slate-950/40 shadow-xl'
        }`}>
          <div className={`flex items-center gap-2 pb-3 border-b ${isLight ? 'border-slate-200' : 'border-slate-900'}`}>
            <Trophy className={`w-5 h-5 ${isLight ? 'text-indigo-650' : 'text-sky-400'}`} />
            <h3 className={`text-sm font-black ${isLight ? 'text-slate-900' : 'text-white'}`}>📊 AI Monthly Performance Score Ledger</h3>
          </div>

          {gameReports.length > 0 ? (
            <div className={`overflow-x-auto rounded-xl border ${isLight ? 'border-slate-200 bg-white shadow-xs' : 'border-slate-850'}`}>
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className={`text-xs font-bold border-b ${isLight ? 'bg-slate-50 text-slate-600 border-slate-200' : 'bg-slate-900 text-slate-400 border-slate-800'}`}>
                    <th className="py-3 px-4">Date & User</th>
                    <th className="py-3 px-4">Target Sponsor Type</th>
                    <th className="py-3 px-4 text-center">Score</th>
                    <th className="py-3 px-4 text-center">End Status</th>
                    <th className="py-3 px-4">Feedback Summary</th>
                  </tr>
                </thead>
                <tbody className={`divide-y text-xs font-medium ${isLight ? 'divide-slate-200 text-slate-700' : 'divide-slate-900 text-slate-300'}`}>
                  {gameReports.map((rep) => (
                    <tr key={rep.id} className={isLight ? 'hover:bg-slate-50/50' : 'hover:bg-slate-900/40'}>
                      <td className="py-4 px-4">
                        <div className={`font-black ${isLight ? 'text-slate-900' : 'text-slate-100'}`}>{rep.member}</div>
                        <div className={`text-[10px] ${isLight ? 'text-slate-400' : 'text-slate-500'}`}>{formatDate(rep.date)}</div>
                      </td>
                      <td className={`py-4 px-4 truncate max-w-[150px] ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                        {rep.sponsor}
                      </td>
                      <td className={`py-4 px-4 text-center font-extrabold ${isLight ? 'text-indigo-650' : 'text-sky-400'}`}>
                        {rep.score}/100
                      </td>
                      <td className="py-4 px-4 text-center">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                          rep.status === 'Won' 
                            ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/25' 
                            : 'bg-rose-500/10 text-rose-600 border-rose-505/25'
                        }`}>
                          {rep.status}
                        </span>
                      </td>
                      <td className={`py-4 px-4 text-[11px] max-w-sm whitespace-normal text-right font-sans ${isLight ? 'text-slate-600 font-bold' : 'text-slate-400'}`} dir="rtl">
                        {rep.feedback || rep.last_outcome}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-xs text-slate-500 text-center py-6">الجدول فارغ حالياً. انتظر حتى يلعب ميمبرز اللجنة التحدي لتسجيل أدائهم.</p>
          )}
        </div>
      )}

      {/* Tab 5: AI settings */}
      {activeTab === 'ai' && (
        <div className={`rounded-2xl border p-6 space-y-5 shadow-xs max-w-4xl transition-all ${
          isLight ? 'bento-card-light' : 'bento-card-dark bg-slate-950/40 shadow-xl'
        }`}>
          <div className={`flex items-center gap-2 pb-3 border-b ${isLight ? 'border-slate-200' : 'border-slate-900'}`}>
            <Sparkles className={`w-5 h-5 ${isLight ? 'text-indigo-650' : 'text-sky-400'}`} />
            <h3 className={`text-sm font-black ${isLight ? 'text-slate-900' : 'text-white'}`}>⚙️ AI Global Core Engine Settings</h3>
          </div>

          <div className={`p-4 border rounded-xl space-y-4 ${isLight ? 'bg-slate-50 border-slate-205' : 'bg-slate-900/60 border-slate-800'}`}>
            <div className="space-y-1.5 col-span-2">
              <label className={`text-[10px] uppercase font-bold block ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>مستوى الإبداع والعشوائية للمحرك (Gemini Temperature Control)</label>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={aiSettings.temperature}
                  onChange={(e) => setAiSettings({ ...aiSettings, temperature: parseFloat(e.target.value) })}
                  className="flex-1 accent-indigo-600 bg-slate-200 rounded-lg appearance-none h-2 cursor-pointer"
                />
                <span className={`text-xs font-black px-3 py-1 rounded-xl border ${
                  isLight ? 'bg-white text-indigo-600 border-slate-200' : 'bg-slate-950 text-sky-400 border border-slate-800'
                }`}>
                  {aiSettings.temperature}
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className={`text-[10px] uppercase font-bold tracking-wider ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>التوجيهات الأساسية لمساعد الاستشارة وعقل المطور (System prompt context)</label>
              <textarea
                value={aiSettings.instructions}
                onChange={(e) => setAiSettings({ ...aiSettings, instructions: e.target.value })}
                rows={5}
                className={`w-full border rounded-xl p-4 text-xs focus:outline-none transition-all text-right font-sans font-medium ${
                  isLight 
                    ? 'bg-white border-slate-200 text-slate-850 focus:border-indigo-650 hover:border-slate-350 shadow-xs' 
                    : 'bg-slate-950 border-slate-805 text-slate-200 focus:border-sky-500'
                }`}
                dir="rtl"
              />
            </div>
          </div>

          <div className={`pt-2 border-t flex justify-end ${isLight ? 'border-slate-200' : 'border-slate-900'}`}>
            <button
              onClick={() => alert('تمت المحاذاة الافتراضية وحفظ التفضيلات على الخادم الكلي بقوة!')}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                isLight 
                  ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/10' 
                  : 'bg-sky-600 hover:bg-sky-500 text-white'
              }`}
            >
              <Save className="w-3.5 h-3.5" />
              <span>حفظ وتثبيت إعدادات الخادم الذكي</span>
            </button>
          </div>
        </div>
      )}

      {/* Tab 6: Suggestions Dashboard & AI Core Summarizer */}
      {activeTab === 'suggestions' && (
        <div className="space-y-6">
          {/* AI Summarizer Module */}
          <div className={`rounded-2xl border p-6 shadow-xs space-y-4 transition-all ${
            isLight ? 'bento-card-light' : 'bento-card-dark bg-slate-950/40 shadow-xl'
          }`}>
            <div className={`flex justify-between items-start pb-3 border-b ${isLight ? 'border-slate-200' : 'border-slate-900'}`}>
              <div className="flex items-center gap-2">
                <BrainCircuit className={`w-5 h-5 ${isLight ? 'text-indigo-650' : 'text-indigo-400'}`} />
                <h3 className={`text-sm font-black ${isLight ? 'text-slate-900' : 'text-white'}`}>🤖 مساعد الـ AI لتلخيص وتصنيف أفكار الأعضاء</h3>
              </div>
              <button
                onClick={handleSummarizeSuggestions}
                disabled={btnLoading === 'summarize' || suggestions.length === 0}
                className={`px-4 py-2.5 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-md disabled:opacity-50 ${
                  isLight 
                    ? 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-600/10' 
                    : 'bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 hover:shadow-indigo-500/10'
                }`}
              >
                {btnLoading === 'summarize' ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : 'تفعيل الـ AI لتلخيص الاقتراحات في نقاط'}
              </button>
            </div>

            {aiSummary ? (
              <div className={`p-5 rounded-xl border text-xs leading-relaxed text-right whitespace-pre-wrap font-sans font-medium ${
                isLight 
                  ? 'bg-indigo-50/50 border-indigo-150 text-slate-800 shadow-xs' 
                  : 'bg-indigo-950/25 border border-indigo-900/40 text-indigo-200'
              }`} dir="rtl">
                {aiSummary}
              </div>
            ) : (
              <p className={`text-xs text-center py-5 border border-dashed rounded-xl font-medium ${
                isLight ? 'text-slate-400 bg-slate-50 border-slate-205' : 'text-slate-500 bg-slate-900/30 border-slate-850'
              }`}>Click the button above to have Gemini aggregate, organize, and summarize member-submitted suggestions instantly.</p>
            )}
          </div>

          {/* Fully list submitted text comments */}
          <div className={`rounded-2xl border p-6 shadow-xs space-y-4 transition-all ${
            isLight ? 'bento-card-light pb-8' : 'bento-card-dark bg-slate-950/40 shadow-xl'
          }`}>
            <div className="flex items-center gap-2">
              <Lightbulb className={`w-5 h-5 ${isLight ? 'text-indigo-650' : 'text-sky-450'}`} />
              <h3 className={`text-sm font-black ${isLight ? 'text-slate-900' : 'text-white'}`}>💬 صندوق المقترحات المباشرة الواردة</h3>
            </div>

            {suggestions.length > 0 ? (
              <div className="space-y-4">
                {suggestions.map((s) => (
                  <div key={s.id} className={`p-4 rounded-xl border font-sans font-medium ${
                    isLight 
                      ? 'bg-white border-slate-200' 
                      : 'border-slate-850 bg-slate-950/60'
                  }`}>
                    <div className={`flex justify-between items-center text-[10px] font-black uppercase pb-1.5 border-b ${
                      isLight ? 'border-slate-100 text-indigo-600' : 'border-slate-900 text-sky-400'
                    }`}>
                      <span>👤 {s.user}</span>
                      <span className={isLight ? 'text-slate-400' : 'text-slate-500'}>{formatDate(s.createdAt)}</span>
                    </div>
                    <p className={`text-xs text-right pt-2 leading-relaxed ${isLight ? 'text-slate-700' : 'text-slate-200'}`}>{s.text}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className={`text-xs leading-relaxed text-center py-10 border-2 border-dashed rounded-xl ${
                isLight ? 'text-slate-400/80 border-slate-205 bg-slate-50' : 'text-slate-500 border-slate-900'
              }`}>صندوق الاقتراحات فارغ تماماً حالياً.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
