import React from 'react';
import { motion } from 'motion/react';
import { Trophy, Award, Star, Zap, ShieldAlert, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { Member } from '../types';

interface ScoreboardProps {
  user: Member;
  allMembers?: Record<string, Member>;
  currentTheme?: string;
}

export default function Scoreboard({ user, allMembers = {}, currentTheme }: ScoreboardProps) {
  // Convert map to array and sort by points descending
  const leaderboardList = Object.values(allMembers).sort((a, b) => b.points - a.points);
  const isLight = currentTheme === 'SPE Cyber Blue';

  // Compute current level threshold and progress
  // Leveling milestones: 400 XP (B-Tier), 1000 XP (A-Tier), 2000 XP (S-Tier)
  let nextMilestone = 400;
  let currentMilestoneBase = 0;
  let tierLabel = 'Rising Aspirant (C-Tier)';
  let nextTierLabel = 'Dedicated Achiever (B-Tier)';
  let tierColor = 'from-emerald-500 to-green-500';
  let badgeIcon = '🌱';

  if (user.points >= 2000) {
    nextMilestone = 5000;
    currentMilestoneBase = 2000;
    tierLabel = 'Elite Legend (S-Tier)';
    nextTierLabel = 'Infinite Mastery';
    tierColor = 'from-rose-500 to-amber-500 text-amber-300';
    badgeIcon = '👑';
  } else if (user.points >= 1000) {
    nextMilestone = 2000;
    currentMilestoneBase = 1000;
    tierLabel = 'Outstanding Champ (A-Tier)';
    nextTierLabel = 'Elite Legend (S-Tier)';
    tierColor = 'from-cyan-500 to-blue-600';
    badgeIcon = '🔥';
  } else if (user.points >= 400) {
    nextMilestone = 1000;
    currentMilestoneBase = 400;
    tierLabel = 'Dedicated Achiever (B-Tier)';
    nextTierLabel = 'Outstanding Champ (A-Tier)';
    tierColor = 'from-violet-500 to-indigo-600';
    badgeIcon = '✨';
  }

  const range = nextMilestone - currentMilestoneBase;
  const progressPercent = Math.min(
    100,
    Math.max(0, ((user.points - currentMilestoneBase) / range) * 100)
  );

  return (
    <div className="flex flex-col gap-6">
      {/* Premium Level Ledger Cards - DataCamp Inspired */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Dynamic score block */}
        <div className={`md:col-span-2 relative overflow-hidden flex flex-col justify-between transition-all ${
          isLight ? 'bento-card-light' : 'bento-card-dark'
        }`}>
          {/* Ambient Glows only in dark mode */}
          {!isLight && (
            <>
              <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-blue-500/10 blur-3xl" />
              <div className="absolute -left-12 -bottom-12 w-48 h-48 rounded-full bg-purple-500/10 blur-3xl" />
            </>
          )}

          <div className="flex justify-between items-start mb-4">
            <div>
              <span className={`text-[10px] font-bold tracking-widest uppercase flex items-center gap-1.5 ${
                isLight ? 'text-indigo-600' : 'text-sky-400'
              }`}>
                <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500" /> XP & Performance Ledger
              </span>
              <h2 className={`text-xl font-black mt-1.5 ${isLight ? 'text-slate-950' : 'text-white'}`}>DataCamp Level Tracker</h2>
            </div>
            <div className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 border ${
              isLight ? 'bg-slate-100 border-slate-200 text-slate-700' : 'bg-slate-800/80 border-slate-700/80 text-slate-300'
            }`}>
              <span>Tier Class:</span>
              <span className={isLight ? 'text-indigo-600' : 'text-sky-400'}>{user.rank}</span>
            </div>
          </div>

          <div className="flex items-baseline gap-2 my-2">
            <span className={`text-6xl font-black tracking-tight ${
              isLight ? 'text-indigo-650 bg-gradient-to-r from-indigo-750 to-indigo-500 bg-clip-text text-transparent' : 'bg-gradient-to-r from-sky-400 via-cyan-400 to-indigo-500 bg-clip-text text-transparent'
            }`}>
              {user.points}
            </span>
            <span className={`text-xs font-extrabold uppercase tracking-widest ${isLight ? 'text-slate-400' : 'text-slate-500'}`}>Points (XP)</span>
          </div>

          {/* Progress indicators */}
          <div className="mt-4">
            <div className="flex justify-between text-xs mb-2 font-bold">
              <span className="flex items-center gap-1">
                <span>{badgeIcon}</span>
                <span className={isLight ? 'text-slate-700' : 'text-slate-200'}>{tierLabel}</span>
              </span>
              <span className={isLight ? 'text-slate-500' : 'text-slate-400'}>
                Next up: <span className={isLight ? 'text-indigo-600 font-bold' : 'text-sky-450'}>{nextMilestone} XP</span>
              </span>
            </div>
            {/* The responsive colored bar */}
            <div className={`w-full h-3 rounded-full overflow-hidden p-0.5 border ${
              isLight ? 'bg-slate-200/70 border-slate-300/10' : 'bg-slate-800/80 border-slate-700/20'
            }`}>
              <div 
                className={`h-full rounded-full bg-gradient-to-r ${tierColor} transition-all duration-1000 ease-out`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="flex justify-between text-[11px] text-slate-500 mt-1.5 font-medium">
              <span>Current level base: {currentMilestoneBase}</span>
              <span>Level Progress: {Math.floor(progressPercent)}%</span>
            </div>
          </div>
        </div>

        {/* Level details & summary */}
        <div className={`p-6 flex flex-col justify-between transition-all ${
          isLight ? 'bento-card-light' : 'bento-card-dark bg-slate-950/40 backdrop-blur-md'
        }`}>
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Award className={`w-5 h-5 ${isLight ? 'text-indigo-600' : 'text-amber-400'}`} />
              <h3 className={`text-sm font-black ${isLight ? 'text-slate-900' : 'text-white'}`}>SPE Rank Perks</h3>
            </div>
            <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
              Earn XP by submitting high-quality lead generation XLS tables, closing negotiation deals on the Arena Simulator, and contributing tactical ideas.
            </p>
          </div>

          <div className="space-y-2 mt-4">
            <div className={`flex items-center justify-between p-2.5 rounded-xl text-xs border ${
              isLight ? 'bg-slate-50 border-slate-200/50 text-slate-800' : 'bg-slate-900/60 border-slate-800/40 text-slate-200'
            }`}>
              <span className="text-slate-400 font-bold">Team:</span>
              <span className={`font-black ${isLight ? 'text-indigo-700' : 'text-sky-400'}`}>{user.group}</span>
            </div>
            <div className={`flex items-center justify-between p-2.5 rounded-xl text-xs border ${
              isLight ? 'bg-slate-50 border-slate-200/50 text-slate-800' : 'bg-slate-900/60 border-slate-800/40 text-slate-200'
            }`}>
              <span className="text-slate-400 font-bold">Next Class:</span>
              <span className="font-bold">{nextTierLabel}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Structured Level Definitions */}
      <div className={`p-6 transition-all ${isLight ? 'bento-card-light' : 'bento-card-dark bg-slate-950/20'}`}>
        <h3 className={`text-sm font-black mb-4 flex items-center gap-2 ${isLight ? 'text-slate-900' : 'text-white'}`}>
          <Star className={`w-4 h-4 ${isLight ? 'text-indigo-600' : 'text-sky-400'}`} /> Chapter Gamification Tiers ({user.rank})
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className={`p-3.5 rounded-2xl border flex flex-col gap-1 transition-all ${
            user.rank === 'S-Tier' 
              ? (isLight ? 'bg-rose-50 border-rose-300 text-rose-955 shadow-xs' : 'bg-rose-950/20 border-rose-500/40 shadow-rose-950/30' ) 
              : (isLight ? 'bg-slate-50/50 border-slate-200/60 text-slate-800' : 'bg-slate-900/10 border-slate-800/60')
          }`}>
            <span className={`text-xs font-black flex items-center gap-1 ${isLight ? 'text-slate-900' : 'text-white'}`}>👑 S-Tier</span>
            <span className={`text-[9px] font-bold uppercase tracking-wider ${isLight ? 'text-rose-600' : 'text-rose-400'}`}>Points &gt; 2000</span>
            <p className="text-[11px] text-slate-500 mt-1">Suez BD Legends, reserved for members with outstanding deals negotiated.</p>
          </div>
          <div className={`p-3.5 rounded-2xl border flex flex-col gap-1 transition-all ${
            user.rank === 'A-Tier' 
              ? (isLight ? 'bg-cyan-50 border-cyan-300 text-cyan-955 shadow-xs' : 'bg-cyan-950/20 border-cyan-500/40 shadow-cyan-950/30' ) 
              : (isLight ? 'bg-slate-50/50 border-slate-200/60 text-slate-800' : 'bg-slate-900/10 border-slate-800/60')
          }`}>
            <span className={`text-xs font-black flex items-center gap-1 ${isLight ? 'text-slate-900' : 'text-white'}`}>🔥 A-Tier</span>
            <span className={`text-[9px] font-bold uppercase tracking-wider ${isLight ? 'text-cyan-600' : 'text-cyan-400'}`}>Points 1000 - 1999</span>
            <p className="text-[11px] text-slate-500 mt-1">Outstanding chapters champs closing sponsorships consistently.</p>
          </div>
          <div className={`p-3.5 rounded-2xl border flex flex-col gap-1 transition-all ${
            user.rank === 'B-Tier' 
              ? (isLight ? 'bg-indigo-50 border-indigo-200 text-indigo-950 shadow-xs' : 'bg-violet-950/20 border-violet-500/40 shadow-violet-950/30' ) 
              : (isLight ? 'bg-slate-50/50 border-slate-200/60 text-slate-800' : 'bg-slate-900/10 border-slate-800/60')
          }`}>
            <span className={`text-xs font-black flex items-center gap-1 ${isLight ? 'text-slate-900' : 'text-white'}`}>✨ B-Tier</span>
            <span className={`text-[9px] font-bold uppercase tracking-wider ${isLight ? 'text-indigo-650' : 'text-violet-400'}`}>Points 400 - 999</span>
            <p className="text-[11px] text-slate-500 mt-1">Active, hardworking members keeping campaign records verified and tidy.</p>
          </div>
          <div className={`p-3.5 rounded-2xl border flex flex-col gap-1 transition-all ${
            user.rank === 'C-Tier' 
              ? (isLight ? 'bg-emerald-50 border-emerald-200 text-emerald-950 shadow-xs' : 'bg-emerald-950/20 border-emerald-500/40 shadow-emerald-950/30' ) 
              : (isLight ? 'bg-slate-50/50 border-slate-200/60 text-slate-800' : 'bg-slate-900/10 border-slate-800/60')
          }`}>
            <span className={`text-xs font-black flex items-center gap-1 ${isLight ? 'text-slate-900' : 'text-white'}`}>🌱 C-Tier</span>
            <span className={`text-[9px] font-bold uppercase tracking-wider ${isLight ? 'text-emerald-700' : 'text-emerald-400'}`}>Points &lt; 400</span>
            <p className="text-[11px] text-slate-500 mt-1">Rising stars beginning their campaign development journeys.</p>
          </div>
        </div>
      </div>

      {/* Global Peer Comparison Leaderboard */}
      <div className={`p-6 transition-all ${isLight ? 'bento-card-light' : 'bento-card-dark bg-slate-950/30 backdrop-blur-sm'}`}>
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2">
            <Trophy className={`w-5 h-5 ${isLight ? 'text-indigo-650' : 'text-amber-400'}`} />
            <h3 className={`text-sm font-black ${isLight ? 'text-slate-900' : 'text-white'}`}>BD Peer Leaderboard</h3>
          </div>
          <span className="text-xs text-slate-400 font-bold">Rankings sync live across chapter databases</span>
        </div>

        <div className={`overflow-x-auto rounded-2xl border ${isLight ? 'border-slate-200/80 bg-white' : 'border-slate-800/80 bg-slate-950/20'}`}>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={`text-[10px] font-extrabold uppercase tracking-widest border-b ${
                isLight ? 'bg-slate-50 border-slate-200 text-slate-500' : 'bg-slate-900/80 border-slate-800 text-slate-400'
              }`}>
                <th className="py-3 px-4 text-center w-16">Rank</th>
                <th className="py-3 px-4">Member Persona</th>
                <th className="py-3 px-4">Operational focus</th>
                <th className="py-3 px-4 text-center">Gaming Tier</th>
                <th className="py-3 px-4 text-right pr-6">Activity points</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${isLight ? 'divide-slate-100' : 'divide-slate-850'}`}>
              {leaderboardList.map((m, index) => {
                const isCurrentUser = m.name === user.name;
                return (
                  <tr 
                    key={m.name} 
                    className={`text-xs transition-colors ${
                      isCurrentUser 
                        ? (isLight ? 'bg-indigo-50/60 font-medium' : 'bg-sky-500/10') 
                        : (isLight ? 'hover:bg-slate-50/50 text-slate-700' : 'hover:bg-slate-900/30 text-slate-300')
                    }`}
                  >
                    <td className="py-3.5 px-4 text-center font-black">
                      {index === 0 ? <span className="text-base">🥇</span> :
                       index === 1 ? <span className="text-base">🥈</span> :
                       index === 2 ? <span className="text-base">🥉</span> : 
                       <span className="text-slate-450 text-[11px]">{index + 1}</span>}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2.5 font-bold">
                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center font-black text-[10px] border uppercase ${
                          isLight ? 'bg-slate-100 text-slate-700 border-slate-200' : 'bg-slate-800 text-slate-300 border-slate-700/80'
                        }`}>
                          {m.name.slice(0, 2)}
                        </div>
                        <div className="flex flex-col">
                          <span className={`font-bold flex items-center gap-1.5 ${isLight ? 'text-slate-900' : 'text-slate-100'}`}>
                            {m.name} 
                            {isCurrentUser && <span className={`text-[10px] px-2 py-0.5 rounded font-black ${isLight ? 'bg-indigo-600 text-white' : 'bg-sky-600 text-white'}`}>YOU</span>}
                          </span>
                          <span className="text-[10px] text-slate-450">{m.role}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-500">
                      {m.group}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className={`inline-block text-[10px] font-black px-2.5 py-0.5 rounded-full ${
                        m.rank === 'S-Tier' ? (isLight ? 'bg-rose-100 text-rose-700 border border-rose-200' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20') :
                        m.rank === 'A-Tier' ? (isLight ? 'bg-cyan-100 text-cyan-800 border border-cyan-200' : 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20') :
                        m.rank === 'B-Tier' ? (isLight ? 'bg-indigo-100 text-indigo-700 border border-indigo-200' : 'bg-violet-500/10 text-violet-400 border border-violet-500/20') :
                        (isLight ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20')
                      }`}>
                        {m.rank}
                      </span>
                    </td>
                    <td className={`py-3.5 px-4 text-right font-black pr-6 ${isLight ? 'text-indigo-600' : 'text-sky-455'}`}>
                      {m.points} XP
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
