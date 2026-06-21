import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, 
  Award, 
  ShieldCheck, 
  Users, 
  Settings, 
  FileText, 
  MessageSquare, 
  Lightbulb, 
  LogIn, 
  Sparkles, 
  Activity, 
  ShieldAlert,
  Zap,
  CheckCircle2,
  Lock,
  Compass,
  Phone,
  Linkedin
} from 'lucide-react';

import { Member } from './types';
import Sidebar from './components/Sidebar';
import Scoreboard from './components/Scoreboard';
import StrategicAI from './components/StrategicAI';
import BDArcade from './components/BDArcade';
import TaskCenter from './components/TaskCenter';
import HeadControl from './components/HeadControl';

export default function App() {
  // 1. Auth states & database Syncing
  const [user, setUser] = useState<Member | null>(null);
  const [authName, setAuthName] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  
  // Interface parameters
  const [currentTheme, setCurrentTheme] = useState<'SPE Dark Mode' | 'SPE Cyber Blue'>('SPE Dark Mode');
  const [activeTab, setActiveTab] = useState<string>('My Dashboard & Profile');
  const [allMembers, setAllMembers] = useState<Record<string, Member>>({});

  // 2. SOLVES REQUEST 1: SESSION PERSISTENCE ON PAGE REFRESH
  useEffect(() => {
    const cachedName = localStorage.getItem('spe_bd_auth_name');
    if (cachedName) {
      setAuthLoading(true);
      fetch('/api/auth/access', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: cachedName })
      })
        .then(res => {
          if (!res.ok) throw new Error('Token compromised');
          return res.json();
        })
        .then(data => {
          if (data.success && data.user) {
            setUser(data.user);
            // Default first opened tab based on role
            if (data.user.role === 'Head') {
              setActiveTab('Control Center');
            } else {
              setActiveTab('My Dashboard & Profile');
            }
            // Fetch structural peer comparison lists
            fetchMembersList();
          }
        })
        .catch(err => {
          console.error('Session checkout failed:', err);
          localStorage.removeItem('spe_bd_auth_name');
        })
        .finally(() => setAuthLoading(false));
    }
  }, []);

  const fetchMembersList = () => {
    fetch('/api/members')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setAllMembers(data.members);
        }
      })
      .catch(err => console.error('Error loading member comparison directories:', err));
  };

  // Sync member profile whenever points/details update in modular components
  const refreshUserData = () => {
    if (!user) return;
    fetch('/api/me', {
      headers: { 'x-user-name': user.name }
    })
      .then(res => res.json())
      .then(data => {
        if (data.success && data.user) {
          setUser(data.user);
        }
        fetchMembersList();
      })
      .catch(err => console.error(err));
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authName.trim()) {
      setAuthError('Name identifier or login code is required.');
      return;
    }

    setAuthLoading(true);
    setAuthError('');

    try {
      const response = await fetch('/api/auth/access', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: authName.trim() })
      });

      const data = await response.json();
      if (response.ok && data.success && data.user) {
        setUser(data.user);
        
        // Cache name in localStorage to satisfy Request 1!
        const storeName = authName.trim() === 'YASMINE-BD-BOSS' ? 'Yasmine Kholeaf' : data.user.name;
        localStorage.setItem('spe_bd_auth_name', storeName);

        // Adjust tabs
        if (data.user.role === 'Head') {
          setActiveTab('Control Center');
        } else {
          setActiveTab('My Dashboard & Profile');
        }

        fetchMembersList();
      } else {
        setAuthError(data.error || 'Authentication sequence failed.');
      }
    } catch (err) {
      setAuthError('Could not link to server database directory.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('spe_bd_auth_name');
    setUser(null);
    setAuthName('');
  };

  // Profile Edit fields on active member dashboard
  const [linkedinInput, setLinkedinInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (user) {
      setLinkedinInput(user.linkedin || '');
      setPhoneInput(user.phone || '');
    }
  }, [user]);

  const handleSaveProfile = async () => {
    if (!user) return;
    setSavingProfile(true);
    try {
      const res = await fetch('/api/me/update', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-name': user.name,
        },
        body: JSON.stringify({ linkedin: linkedinInput, phone: phoneInput })
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        alert('Profile saved to live databases successfully!');
        fetchMembersList();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSavingProfile(false);
    }
  };

  // Member submit structural idea
  const [ideaText, setIdeaText] = useState('');
  const [submittingIdea, setSubmittingIdea] = useState(false);

  const handleSubmitIdea = async () => {
    if (!user || !ideaText.trim()) return;
    setSubmittingIdea(true);
    try {
      const res = await fetch('/api/suggestions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-name': user.name,
        },
        body: JSON.stringify({ text: ideaText })
      });
      if (res.ok) {
        setIdeaText('');
        alert('Your strategic idea was logged into the Head incubator successfully!');
        fetchMembersList();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSubmittingIdea(false);
    }
  };

  // ----------------------------------------------------
  // 🔒 REGISTRATION / LOGIN PORTAL INTERFACE
  // ----------------------------------------------------
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-slate-950 text-white font-sans relative overflow-hidden">
        {/* Abstract glowing graphics */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-sky-600/10 blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-violet-600/10 blur-2xl animate-pulse delay-700" />

        <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur-xl p-8 relative z-10 shadow-2xl">
          <div className="flex flex-col items-center text-center gap-2 mb-8">
            <div className="w-14 h-14 rounded-2xl bg-sky-600 flex items-center justify-center text-2xl shadow-xl shadow-sky-600/20">
              🔷
            </div>
            <h1 className="text-xl font-black bg-gradient-to-r from-sky-400 to-indigo-400 bg-clip-text text-transparent mt-3">
              SPE Suez University Student Chapter
            </h1>
            <p className="text-xs text-slate-400 font-semibold tracking-wider uppercase">Business Development Hub</p>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] text-slate-450 uppercase font-bold tracking-wider">
                Full Name (English) or Admin Code:
              </label>
              <input
                type="text"
                value={authName}
                onChange={(e) => setAuthName(e.target.value)}
                placeholder="e.g. Alaa Kholeaf"
                className="w-full bg-slate-950 border border-slate-800 hover:border-slate-700 focus:border-sky-500 rounded-xl px-4 py-3 text-sm text-white focus:outline-none transition-all placeholder:text-slate-650"
                disabled={authLoading}
              />
            </div>

            {authError && (
              <div className="p-3 bg-rose-950/40 border border-rose-900/40 rounded-xl flex items-center gap-2 text-rose-300 text-xs text-right" dir="rtl">
                <ShieldAlert className="w-4 h-4 flex-shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full h-11 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-sky-600/15 transition-all text-xs border border-sky-500/30"
            >
              {authLoading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <LogIn className="w-4 h-4" />
              )}
              <span>Access Optimization Suite</span>
            </button>
          </form>

          {/* Quick instructions for the user */}
          <div className="mt-6 pt-5 border-t border-slate-800 text-center space-y-1.5 text-[11px] text-slate-500">
            <p>👥 <span className="font-semibold text-slate-400">Members signup:</span> Input any English name to start competing immediately!</p>
          </div>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------
  // 🔷 HUB MAIN DASHBOARD FRAMEWORK (Full-stack UI)
  // ----------------------------------------------------
  const isLight = currentTheme === 'SPE Cyber Blue';

  return (
    <div className={`min-h-screen flex transition-all duration-500 ${
      isLight ? 'bento-bg-light text-slate-800 font-sans' : 'mesh-bg-dark text-slate-200 font-sans'
    }`}>
      {/* Dynamic Gemini-style Sidebar */}
      <Sidebar
        user={user}
        currentTheme={currentTheme}
        onThemeChange={setCurrentTheme}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onLogout={handleLogout}
      />

      {/* Main dynamic workspace view area */}
      <div className="flex-1 flex flex-col h-screen overflow-y-auto min-w-0">
        
        {/* Floater system message info bar */}
        <div className={`px-8 py-3.5 border-b backdrop-blur-sm flex justify-between items-center flex-shrink-0 z-30 transition-all ${
          isLight ? 'bg-white/70 border-slate-200' : 'bg-slate-950/20 border-slate-900'
        }`}>
          <div className="flex items-center gap-2 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className={isLight ? 'text-slate-600' : 'text-slate-400'}>SPE Suez Database Online</span>
            <span className={isLight ? 'text-slate-300' : 'text-slate-600'}>|</span>
            <span className={`text-[10px] px-2 py-0.5 rounded border ${
              isLight ? 'text-indigo-600 bg-indigo-50 border-indigo-100/60 font-bold' : 'text-sky-400 bg-sky-950/30 border-sky-900/30 font-bold'
            }`}>
              Interactive AI Integration Active
            </span>
          </div>

          <div className={`text-right text-[10px] font-bold ${isLight ? 'text-slate-500' : 'text-slate-500'}`}>
            Current Session: <span className={isLight ? 'text-slate-900 font-black' : 'text-slate-300 font-bold'}>{user.name}</span>
          </div>
        </div>

        {/* Dynamic Inner Tab Workspace Container */}
        <div className="flex-1 p-8">
          
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="h-full"
            >
              {/* MEMBER VIEWS */}

              {/* View 1: Member Dashboard and Scoreboard */}
              {activeTab === 'My Dashboard & Profile' && (
                <div className="space-y-8 max-w-6xl font-sans">
                  <div>
                    <h1 className={`text-2xl font-black tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>Ahlan back, {user.name}</h1>
                    <p className={`text-xs mt-1 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Review your chapter rankings, activity ledgers, and professional credentials</p>
                  </div>

                  <Scoreboard user={user} allMembers={allMembers} currentTheme={currentTheme} />

                  {/* Professional Credentials updating widgets */}
                  <div className={`p-6 transition-all mt-6 ${isLight ? 'bento-card-light' : 'bento-card-dark bg-slate-950/40'}`}>
                    <div className={`flex items-center gap-2 pb-3 mb-4 border-b ${isLight ? 'border-slate-200' : 'border-slate-900'}`}>
                      <Compass className={`w-5 h-5 ${isLight ? 'text-indigo-600' : 'text-sky-400'}`} />
                      <h3 className={`text-sm font-black ${isLight ? 'text-slate-900' : 'text-white'}`}>Professional Verification Credentials</h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className={`text-[10px] uppercase font-bold tracking-wider flex items-center gap-1.5 ${isLight ? 'text-slate-550' : 'text-slate-400'}`}>
                          <Linkedin className={`w-3.5 h-3.5 ${isLight ? 'text-indigo-650' : 'text-sky-400'}`} /> LinkedIn Profile Link:
                        </label>
                        <input
                          type="text"
                          value={linkedinInput}
                          onChange={(e) => setLinkedinInput(e.target.value)}
                          placeholder="https://linkedin.com/in/username"
                          className={`w-full border rounded-xl px-4 py-3 text-xs transition-all font-sans font-medium ${
                            isLight ? 'bg-slate-50 border-slate-200/80 text-slate-800 focus:border-indigo-600 focus:bg-white focus:outline-none' : 'bg-slate-950 border-slate-805 text-white focus:border-sky-500 focus:outline-none'
                          }`}
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className={`text-[10px] uppercase font-bold tracking-wider flex items-center gap-1.5 ${isLight ? 'text-slate-550' : 'text-slate-400'}`}>
                          <Phone className={`w-3.5 h-3.5 ${isLight ? 'text-emerald-600' : 'text-emerald-400'}`} /> Contact Phone Number:
                        </label>
                        <input
                          type="text"
                          value={phoneInput}
                          onChange={(e) => setPhoneInput(e.target.value)}
                          placeholder="+201XXXXXXXXX"
                          className={`w-full border rounded-xl px-4 py-3 text-xs transition-all font-sans font-medium ${
                            isLight ? 'bg-slate-50 border-slate-200/80 text-slate-800 focus:border-indigo-600 focus:bg-white focus:outline-none' : 'bg-slate-950 border-slate-805 text-white focus:border-sky-500 focus:outline-none'
                          }`}
                        />
                      </div>
                    </div>

                    <div className={`mt-4 pt-3 border-t flex justify-end ${isLight ? 'border-slate-100' : 'border-slate-900'}`}>
                      <button
                        onClick={handleSaveProfile}
                        disabled={savingProfile}
                        className={`px-5 h-9 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow ${
                          isLight ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/10' : 'bg-sky-600 hover:bg-sky-500 text-white shadow-sky-500/10'
                        }`}
                      >
                        {savingProfile ? (
                          <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        )}
                        <span>Save Profile Data</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* View 2: Active Tasks guidelines */}
              {activeTab === 'Active Tasks & Material' && (
                <div className="space-y-6 max-w-6xl">
                  <div>
                    <h1 className={`text-2xl font-black tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>Active Campaigns Workspace</h1>
                    <p className={`text-xs mt-1 ${isLight ? 'text-slate-500' : 'text-slate-450'}`}>Review targets, access materials, and upload structural verify sheets</p>
                  </div>
                  <TaskCenter userName={user.name} onPointsUpdate={(pts) => refreshUserData()} currentTheme={currentTheme} />
                </div>
              )}

              {/* View 3: AI Consultation page */}
              {activeTab === 'Strategic AI Consultation' && (
                <StrategicAI userName={user.name} currentTheme={currentTheme} />
              )}

              {/* View 4: Live Client Negotiator game */}
              {activeTab === 'The BD Arcade Game' && (
                <div className="space-y-6 max-w-6xl">
                  <div>
                    <h1 className={`text-2xl font-black tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>The BD Pitch Simulator</h1>
                    <p className={`text-xs mt-1 ${isLight ? 'text-slate-500' : 'text-slate-450'}`}>Hone your negotiation arguments. Close 4 pitches with an adapting AI cliente.</p>
                  </div>
                  <BDArcade userName={user.name} onPointsUpdate={(pts) => refreshUserData()} currentTheme={currentTheme} />
                </div>
              )}

              {/* View 5: Submit strategic idea */}
              {activeTab === 'Submit Idea' && (
                <div className={`space-y-6 max-w-3xl rounded-2xl border p-6 transition-all leading-relaxed ${
                  isLight ? 'bento-card-light' : 'bento-card-dark bg-slate-950/40 shadow-xl'
                }`}>
                  <div className={`flex items-center gap-2 pb-3 border-b ${isLight ? 'border-slate-200' : 'border-slate-900'}`}>
                    <Lightbulb className={`w-5 h-5 ${isLight ? 'text-indigo-600' : 'text-sky-400'}`} />
                    <h3 className={`text-sm font-black ${isLight ? 'text-slate-900' : 'text-white'}`}>صندوق تقديم المقترحات والأفكار للشابتر</h3>
                  </div>

                  <p className={`text-xs leading-relaxed font-sans text-right ${isLight ? 'text-slate-600' : 'text-slate-400'}`} dir="rtl">
                    اقترحوا هنا أي أفكار إبداعية حابين نناقشها ونعملها في حدث <span className={`font-bold ${isLight ? 'text-indigo-600' : 'text-sky-450'}`}>PACE 2026</span>، سواء رغبتكم في سيشنات فنية مخصصة، أو باقات رعايات غير تقليدية حابين نستعرضها للجهات البترولية. صغ الفكرة في نقاط واضحة:
                  </p>

                  <div className="space-y-1.5 pt-2">
                    <label className={`text-[10px] uppercase font-bold tracking-wider ${isLight ? 'text-slate-400' : 'text-slate-505'}`}>اكتبي فكرتك بوضوح هنا:</label>
                    <textarea
                      value={ideaText}
                      onChange={(e) => setIdeaText(e.target.value)}
                      placeholder="e.g. تنظيم رعاية مع شركة اتصالات لتوفير باقات إنترنت مجانية للطلاب في الحدث..."
                      rows={5}
                      className={`w-full border rounded-xl p-4 text-xs focus:outline-none transition-all text-right font-sans font-medium ${
                        isLight 
                          ? 'bg-white border-slate-200 hover:border-slate-350 focus:border-indigo-650 text-slate-850' 
                          : 'bg-slate-950 border-slate-805 text-slate-200 focus:border-sky-500'
                      }`}
                      dir="rtl"
                    />
                  </div>

                  <div className={`pt-2 border-t flex justify-end ${isLight ? 'border-slate-200' : 'border-slate-900'}`}>
                    <button
                      onClick={handleSubmitIdea}
                      disabled={submittingIdea || !ideaText.trim()}
                      className={`px-5 py-2.5 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                        isLight ? 'bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/10' : 'bg-sky-600 hover:bg-sky-500'
                      }`}
                    >
                      {submittingIdea ? (
                        <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      )}
                      <span>إرسال المقترح للجنة</span>
                    </button>
                  </div>
                </div>
              )}


              {/* HEAD VIEWS (Access restricted based on account Sync metadata) */}
              {isHeadNavTab(activeTab) && (
                <HeadControl 
                  onPointsUpdate={refreshUserData} 
                  currentTheme={currentTheme}
                  activeHeadTab={activeTab}
                  onHeadTabChange={setActiveTab}
                />
              )}

            </motion.div>
          </AnimatePresence>

        </div>
      </div>
    </div>
  );
}

// Check if tab requests Head authorization rules
function isHeadNavTab(tabId: string): boolean {
  return [
    'Control Center',
    'All Members Profiles',
    'Arcade Simulator Settings',
    'AI Monthly Performance Reports',
    'AI Engine Settings',
    'Suggestions Dashboard'
  ].includes(tabId);
}
