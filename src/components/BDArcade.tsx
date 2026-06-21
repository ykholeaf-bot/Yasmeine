import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Gamepad2, User, Trophy, ShieldAlert, Zap, RefreshCw, Send, Sparkles, HelpCircle, AlertCircle } from 'lucide-react';
import { ChatMessage, GameSettings } from '../types';
import { detectDirection } from '../utils';

interface BDArcadeProps {
  userName: string;
  onPointsUpdate: (newPoints: number) => void;
  currentTheme?: string;
}

export default function BDArcade({ userName, onPointsUpdate, currentTheme }: BDArcadeProps) {
  const [settings, setSettings] = useState<GameSettings>({
    sponsor_type: 'Technical Sponsor (شركة تدريب واستشارات بترولية)',
    language: 'العربية',
    persona_desc: 'مدير تسويق ذكي ومحترف بالشركة يركز على العائد الرقمي للطلاب المستفيدين.'
  });
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [turns, setTurns] = useState(0);
  const [gameStatus, setGameStatus] = useState<'Active' | 'Won' | 'Lost'>('Active');
  const [loading, setLoading] = useState(false);
  const [evaluation, setEvaluation] = useState<{
    score?: number;
    feedback?: string;
  } | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const isLight = currentTheme === 'SPE Cyber Blue';

  // Initialize and get campaign configuration parameters on mount
  useEffect(() => {
    fetch('/api/game/settings')
      .then(res => res.json())
      .then(data => {
        if (data.sponsor_type) {
          setSettings(data);
        }
      })
      .catch(err => console.error('Error fetching game settings:', err));

    resetGame();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const resetGame = () => {
    setMessages([
      {
        role: 'assistant',
        text: settings.language === 'العربية' 
          ? 'مرحباً، تفضل يا فندم معك المسؤول عن قطاع الدعم المجتمعي بالشركة.. ما هو طبيعة البروبوزال الذي يقدمه شابتر جامعة السويس للبترول هذا العام؟' 
          : 'Hello. I am the director of sponsorships. Please state what proposal details you have prepared for us today.'
      }
    ]);
    setTurns(0);
    setGameStatus('Active');
    setEvaluation(null);
  };

  const currentStepDifficulty = turns <= 1 
    ? 'Easy (العميل هادئ)' 
    : (turns === 2 ? 'Medium (بدأ التدقيق)' : 'S-Tier (عنيد وصعب جداً)');

  const handleSend = async () => {
    if (!inputText.trim() || loading || gameStatus !== 'Active') return;

    const userPitch = inputText.trim();
    const updatedMessages = [...messages, { role: 'user' as const, text: userPitch }];
    setMessages(updatedMessages);
    setInputText('');
    setLoading(true);

    const nextTurn = turns + 1;
    setTurns(nextTurn);

    try {
      const response = await fetch('/api/ai/negotiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updatedMessages,
          sector: settings.sponsor_type,
          language: settings.language,
          persona: settings.persona_desc,
          turn: nextTurn,
          memberName: userName,
        })
      });

      if (!response.ok) throw new Error('Simulation failed');

      const data = await response.json();

      if (nextTurn >= 4) {
        // Final evaluation decision turn
        setGameStatus(data.status || 'Lost');
        setMessages((prev) => [...prev, { role: 'assistant', text: data.reply }]);
        setEvaluation({
          score: data.score || 0,
          feedback: data.feedback || ''
        });

        // Broadcast/commit scores directly to backend history
        const reportRes = await fetch('/api/game/reports', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-user-name': userName
          },
          body: JSON.stringify({
            sponsor: settings.sponsor_type,
            outcome: data.reply,
            status: data.status || 'Lost',
            score: data.score || 50,
            feedback: data.feedback || ''
          })
        });

        if (reportRes.ok) {
          const reportData = await reportRes.json();
          if (reportData.memberPoints) {
            onPointsUpdate(reportData.memberPoints);
          }
        }
      } else {
        // Standard conversational dialogue reply
        setMessages((prev) => [...prev, { role: 'assistant', text: data.reply }]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Simulation Arena parameters panel */}
      <div className={`lg:col-span-1 rounded-2xl border p-6 flex flex-col gap-5 h-fit shadow-xs transition-all ${
        isLight ? 'bento-card-light' : 'bento-card-dark bg-slate-950/40 shadow-lg'
      }`}>
        <div className={`flex items-center gap-2 pb-3 border-b transition-all ${isLight ? 'border-slate-150' : 'border-slate-900'}`}>
          <Gamepad2 className={`w-5 h-5 ${isLight ? 'text-indigo-600' : 'text-sky-400'}`} />
          <h3 className={`text-sm font-black ${isLight ? 'text-slate-900' : 'text-slate-100'}`}>The BD Pitch Simulator</h3>
        </div>

        <div className="space-y-4">
          <div className={`rounded-xl border p-4 transition-all ${isLight ? 'bg-slate-50/60 border-slate-205/60' : 'bg-slate-900/60 border-slate-850'}`}>
            <span className={`text-[9px] uppercase font-black tracking-wider block mb-1 ${isLight ? 'text-slate-400' : 'text-slate-500'}`}>Target Sponsor Category</span>
            <span className={`text-xs font-black ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>{settings.sponsor_type}</span>
          </div>

          <div className={`rounded-xl border p-4 transition-all ${isLight ? 'bg-slate-50/60 border-slate-205/60' : 'bg-slate-900/60 border-slate-850'}`}>
            <span className={`text-[9px] uppercase font-black tracking-wider block mb-1 ${isLight ? 'text-slate-400' : 'text-slate-500'}`}>Mandatory Language</span>
            <span className={`text-xs font-black flex items-center gap-1.5 ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
              🌐 {settings.language}
            </span>
          </div>

          <div className={`rounded-xl border p-4 transition-all ${isLight ? 'bg-slate-50/60 border-slate-205/60' : 'bg-slate-900/60 border-slate-850'}`}>
            <span className={`text-[9px] uppercase font-black tracking-wider block mb-1 ${isLight ? 'text-slate-400' : 'text-slate-500'}`}>Client Personality Profile</span>
            <p className={`text-xs leading-relaxed mt-1 font-sans font-medium ${isLight ? 'text-slate-655' : 'text-slate-400'}`}>
              {settings.persona_desc || 'لا يوجد ملف شخصي مخصص حالياً.'}
            </p>
          </div>

          <div className={`rounded-xl border p-4 flex justify-between items-center transition-all ${
            isLight ? 'bg-slate-50/60 border-slate-205/60' : 'bg-slate-900/60 border-slate-850'
          }`}>
            <div>
              <span className={`text-[9px] uppercase font-black tracking-wider block ${isLight ? 'text-slate-400' : 'text-slate-500'}`}>Round Difficulty level</span>
              <span className={`text-xs font-black mt-1 inline-block ${isLight ? 'text-indigo-650' : 'text-amber-400'}`}>{currentStepDifficulty}</span>
            </div>
            <Zap className={`w-5 h-5 animate-pulse ${turns >= 3 ? 'text-rose-500 fill-rose-500/20' : (isLight ? 'text-indigo-600' : 'text-amber-400')}`} />
          </div>
        </div>

        {/* Level rewards disclosure */}
        <div className={`p-4 rounded-xl flex gap-3 text-xs leading-relaxed transition-all ${
          isLight ? 'bg-indigo-50 border border-indigo-100 text-indigo-950' : 'bg-sky-950/20 border border-sky-900/40 text-sky-300'
        }`}>
          <Sparkles className={`w-5 h-5 flex-shrink-0 ${isLight ? 'text-indigo-600' : 'text-sky-400'}`} />
          <div>
            <p className="font-extrabold">XP Leveling Rules:</p>
            <p className={`mt-0.5 text-[11px] ${isLight ? 'text-indigo-600' : 'text-sky-400'}`}>Winning a client awards <span className="font-black">+250 XP</span>. Rejection yields <span className="font-black">+50 XP</span> as a learning incentive.</p>
          </div>
        </div>
      </div>

      {/* Main chat simulation room */}
      <div className={`lg:col-span-2 flex flex-col h-[calc(100vh-12rem)] rounded-2xl border overflow-hidden transition-all ${
        isLight ? 'bento-card-light' : 'bento-card-dark bg-slate-950/20 shadow-xl'
      }`}>
        {/* Game status header */}
        <div className={`p-4 border-b flex justify-between items-center transition-all ${
          isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-900/60 border-slate-800'
        }`}>
          <div className="flex items-center gap-2">
            <User className={`w-4 h-4 ${isLight ? 'text-slate-500' : 'text-slate-200'}`} />
            <span className={`text-xs font-black ${isLight ? 'text-slate-900' : 'text-slate-200'}`}>Sponsor Portfolio Negotiation Arena</span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className={isLight ? 'text-slate-455 font-bold' : 'text-slate-500'}>Dialog Exchanges:</span>
            <span className={`font-black px-2.5 py-1 rounded border transition-all ${
              isLight ? 'text-indigo-600 bg-white border-slate-200 shadow-xs' : 'text-sky-400 bg-slate-900 border-slate-850'
            }`}>
              {turns} / 4
            </span>
          </div>
        </div>

        {/* Chat bubbles */}
        <div className={`flex-1 p-6 overflow-y-auto space-y-4 transition-all ${
          isLight ? 'bg-slate-50/25' : 'bg-gradient-to-b from-slate-950/30 via-transparent to-slate-950/30'
        }`}>
          {messages.map((m, index) => {
            const isUser = m.role === 'user';
            const dir = detectDirection(m.text);
            return (
              <div key={index} className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'}`}>
                <div 
                  className={`max-w-[80%] rounded-2xl p-4 shadow-sm border ${
                    isUser 
                      ? (isLight ? 'bg-indigo-600 border-indigo-500 text-white rounded-br-none font-sans font-medium' : 'bg-sky-600 border-sky-500 text-white rounded-br-none font-sans') 
                      : (isLight ? 'bg-white border-slate-200 text-slate-850 rounded-bl-none font-sans font-medium shadow-xs' : 'bg-slate-900 border-slate-850 text-slate-200 rounded-bl-none font-sans')
                  }`}
                  style={{
                    direction: dir,
                    textAlign: dir === 'rtl' ? 'right' : 'left'
                  }}
                >
                  <div className={`text-[9px] uppercase font-black tracking-widest mb-1 ${isLight ? (isUser ? 'text-white/80' : 'text-slate-400') : 'text-slate-500'}`}>
                    {isUser ? 'YOUR PITCH' : 'CLIENT / الراعي'}
                  </div>
                  <div className="text-xs leading-relaxed whitespace-pre-wrap select-text font-medium">
                    {m.text}
                  </div>
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex justify-start">
              <div className={`border p-4 rounded-xl rounded-bl-none max-w-[60%] shadow-xs transition-all ${
                isLight ? 'bg-white border-slate-205 text-slate-800' : 'bg-slate-800/80 border-slate-750'
              }`}>
                <div className="flex items-center gap-2">
                  <RefreshCw className={`w-3.5 h-3.5 animate-spin ${isLight ? 'text-indigo-600' : 'text-sky-400'}`} />
                  <span className={`text-xs ${isLight ? 'text-slate-500 font-bold' : 'text-slate-400'}`}>Client is evaluating your proposition and drafting feedback...</span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Final score/review panel */}
        {gameStatus !== 'Active' && evaluation && (
          <div className={`p-6 border-t space-y-4 transition-all ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-900 border-slate-800'}`}>
            <div className={`flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl border ${
              isLight ? 'bg-white border-slate-200' : 'bg-slate-950/80 border-slate-800'
            }`}>
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-xl ${
                  gameStatus === 'Won' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-450'
                }`}>
                  {gameStatus === 'Won' ? '🎉' : '❌'}
                </div>
                <div>
                  <h4 className={`text-sm font-black ${isLight ? 'text-slate-900' : 'text-white'}`}>
                    {gameStatus === 'Won' ? 'Deal Successfully Closed!' : 'Deal Rejected.'}
                  </h4>
                  <p className="text-[11px] text-slate-400">Final evaluation feedback generated by Gemini core</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right">
                  <span className={`text-[10px] block uppercase font-bold tracking-wider ${isLight ? 'text-slate-400' : 'text-slate-550'}`}>Skill Rating</span>
                  <span className={`text-xl font-black ${isLight ? 'text-indigo-600' : 'text-sky-400'}`}>{evaluation.score || 0}/100</span>
                </div>
                <button
                  onClick={resetGame}
                  className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all border ${
                    isLight 
                      ? 'bg-indigo-50 hover:bg-indigo-100 text-indigo-750 border-indigo-200' 
                      : 'bg-slate-800 hover:bg-slate-750 text-white border border-slate-750'
                  }`}
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Negotiate Again</span>
                </button>
              </div>
            </div>

            {evaluation.feedback && (
              <div className={`p-4 rounded-xl text-xs font-sans leading-relaxed whitespace-pre-wrap border ${
                isLight ? 'bg-indigo-50/50 border-indigo-100 text-slate-850' : 'bg-indigo-950/20 border-indigo-900/30 text-indigo-300'
              }`}>
                <Sparkles className={`w-4 h-4 mb-1.5 ${isLight ? 'text-indigo-600' : 'text-indigo-400'}`} />
                <span className={`font-black block mb-1 ${isLight ? 'text-indigo-900' : 'text-indigo-200'}`}>Gemini Constructive Evaluation:</span>
                {evaluation.feedback}
              </div>
            )}
          </div>
        )}

        {/* Input box */}
        {gameStatus === 'Active' && (
          <div className={`p-4 border-t flex gap-2 transition-all ${isLight ? 'bg-slate-50 border-slate-205' : 'bg-slate-900/60 border-slate-800'}`}>
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={turns === 3 ? "اكتب عرضك النهائي والأرقام القوية المقنعة لغلق الاتفاق..." : "اكتب ردك التفاوضي الاحترافي هنا..."}
              className={`flex-1 border rounded-xl px-4 py-3 text-xs focus:outline-none transition-all placeholder:text-slate-400 font-sans font-medium ${
                isLight 
                  ? 'bg-white border-slate-200/80 hover:border-slate-350 focus:border-indigo-600 text-slate-855' 
                  : 'bg-slate-950 border-slate-800 hover:border-slate-755 focus:border-indigo-500 text-white placeholder:text-slate-500'
              }`}
              disabled={loading}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSend();
              }}
            />
            <button
              onClick={handleSend}
              className={`px-5 rounded-xl flex items-center justify-center gap-1.5 transition-all text-xs font-bold disabled:opacity-[0.45] ${
                isLight ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/10' : 'bg-indigo-600 hover:bg-indigo-500 text-white'
              }`}
              disabled={!inputText.trim() || loading}
            >
              <Send className="w-3.5 h-3.5" />
              <span>Submit</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
