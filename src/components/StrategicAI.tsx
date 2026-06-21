import React, { useState, useRef, useEffect } from 'react';
import { Send, RefreshCw, Sparkles, MessageSquareCode, Trash2, HelpCircle } from 'lucide-react';
import { ChatMessage } from '../types';
import { detectDirection } from '../utils';

interface StrategicAIProps {
  userName: string;
  currentTheme?: string;
}

export default function StrategicAI({ userName, currentTheme }: StrategicAIProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      text: 'مرحباً بكِ في وحدة الاستشارات الذكية لتطوير أعمال الشابتر. اطرحي أي سؤال أو فكرة لرعاية ايفينت، وسأناقشها معكِ خطوة بخطوة لتطويرها!'
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const isLight = currentTheme === 'SPE Cyber Blue';

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const presetQuestions = [
    { label: 'خطاب إيميل لشركة بترول 📧', text: 'اكتبلي خطاب إيميل رسمي احترافي للتواصل مع شركة بترول عالمية مثل شلمبرجير لرعاية حدث PACE 2026' },
    { label: 'باقة رعاية مقترحة 📦', text: 'اقترح باقات رعاية غير تقليدية جذابة ومربحة لرعاة كاش ورعاة تقنيين للشابتر' },
    { label: 'التغلب على رفض الميزانية 🛡️', text: 'كيف أفاوض راعي يرفض الدعم المالي بالكامل بحجة ضيق الميزانية؟ ما هي البدائل؟' },
  ];

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const newUserMessage: ChatMessage = { role: 'user', text: textToSend };
    setMessages((prev) => [...prev, newUserMessage]);
    setInputText('');
    setLoading(true);

    try {
      const response = await fetch('/api/ai/consult', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-name': userName,
        },
        body: JSON.stringify({
          messages: [...messages, newUserMessage]
        })
      });

      if (!response.ok) {
        throw new Error('API server down');
      }

      const data = await response.json();
      if (data.reply) {
        setMessages((prev) => [...prev, { role: 'assistant', text: data.reply }]);
      } else {
        throw new Error('No reply');
      }
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: 'عذراً، حدث خطأ في الخادم أثناء معالجة استشارتكِ. يرجى مراجعة إعدادات مفتاح الـ API والمحاولة مجدداً!'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        role: 'assistant',
        text: 'مرحباً بكِ في وحدة الاستشارات الذكية لتطوير أعمال الشابتر. اطرحي أي سؤال أو فكرة لرعاية ايفينت، وسأناقشها معكِ خطوة بخطوة لتطويرها!'
      }
    ]);
  };

  return (
    <div className={`flex flex-col h-[calc(100vh-12rem)] rounded-2xl border overflow-hidden transition-all ${
      isLight ? 'bento-card-light' : 'bento-card-dark bg-slate-950/20 shadow-xl'
    }`}>
      {/* Consultation Header */}
      <div className={`p-4 border-b flex justify-between items-center transition-all ${
        isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-900/60 border-slate-800'
      }`}>
        <div className="flex items-center gap-2.5">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-all ${
            isLight ? 'bg-indigo-50 text-indigo-600 border-indigo-100' : 'bg-sky-600/10 text-sky-400 border border-sky-500/20'
          }`}>
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className={`text-sm font-black flex items-center gap-1.5 ${isLight ? 'text-slate-900' : 'text-slate-100'}`}>
              مستشار التطوير التجاري التفاعلي (AI Partner)
            </h3>
            <p className={`text-[10px] ${isLight ? 'text-slate-505' : 'text-slate-400'}`}>Structured coaching on sponsorship pitches and market relations</p>
          </div>
        </div>

        <button
          onClick={clearChat}
          className={`text-[11px] font-bold p-2 px-3 rounded-xl transition-all flex items-center gap-1.5 border ${
            isLight 
              ? 'bg-slate-100 text-slate-700 border-slate-200 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-200' 
              : 'bg-slate-850 text-slate-400 border border-slate-800 hover:text-rose-455 hover:bg-rose-950/20 hover:border-rose-900/40'
          }`}
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear logs</span>
        </button>
      </div>

      {/* Messages block */}
      <div className={`flex-1 p-6 overflow-y-auto space-y-4 transition-all ${
        isLight ? 'bg-slate-50/25' : 'bg-gradient-to-b from-slate-950/40 via-transparent to-slate-950/40'
      }`}>
        
        {messages.map((m, index) => {
          const dir = detectDirection(m.text);
          const isUser = m.role === 'user';
          return (
            <div 
              key={index} 
              className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[80%] rounded-2xl p-4 shadow-sm border ${
                isUser 
                  ? (isLight ? 'bg-indigo-600 border-indigo-500 text-white rounded-br-none' : 'bg-sky-600 border-sky-500 text-white rounded-br-none') 
                  : (isLight ? 'bg-white border-slate-200 text-slate-800 rounded-bl-none shadow-xs' : 'bg-slate-900 border-slate-800 text-slate-200 rounded-bl-none')
                }`}
                style={{
                  direction: dir,
                  textAlign: dir === 'rtl' ? 'right' : 'left'
                }}
              >
                <div className={`text-[9px] font-black mb-1.5 tracking-wider uppercase ${isLight ? 'text-slate-400' : 'text-slate-500'}`}>
                  {isUser ? 'YOU / ميمبر' : 'SPE BD CONSULTANT 🧠'}
                </div>
                <div className="text-xs leading-relaxed whitespace-pre-wrap select-text font-sans font-medium">
                  {m.text}
                </div>
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex justify-start">
            <div className={`border p-4 rounded-xl rounded-bl-none max-w-[60%] shadow-xs ${
              isLight ? 'bg-white border-slate-205 text-slate-800' : 'bg-slate-900 border-slate-850 text-slate-200'
            }`}>
              <div className="flex items-center gap-3">
                <RefreshCw className={`w-4 h-4 animate-spin ${isLight ? 'text-indigo-600' : 'text-sky-400'}`} />
                <div className="flex flex-col gap-0.5">
                  <span className={`text-xs font-bold ${isLight ? 'text-slate-800' : 'text-slate-300'}`}>Gemini AI is crafting recommendations...</span>
                  <span className="text-[10px] text-slate-500">Checking chapter directories and guidelines</span>
                </div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Preset helper tags */}
      {messages.length === 1 && (
        <div className={`px-6 py-3 border-t transition-all ${
          isLight ? 'px-6 py-4 border-slate-200 bg-slate-50/60' : 'border-slate-900 bg-slate-950/40'
        }`}>
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <HelpCircle className="w-3.5 h-3.5 text-slate-400" /> Suggested topics to ask the advisor:
          </p>
          <div className="flex flex-wrap gap-2">
            {presetQuestions.map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(q.text)}
                className={`text-[10px] py-1.5 px-3 rounded-lg transition-all text-right font-medium border ${
                  isLight 
                    ? 'bg-white border-slate-205 text-slate-700 hover:text-indigo-650 hover:border-indigo-455' 
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-sky-300 hover:border-sky-500/35 hover:bg-slate-850'
                }`}
              >
                {q.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Chat Entry controls */}
      <form 
        onSubmit={(e) => {
          e.preventDefault();
          handleSend(inputText);
        }}
        className={`p-4 border-t flex gap-2 transition-all ${
          isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-900/60 border-slate-808'
        }`}
      >
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="اكتب فكرتك التسويقية أو سؤالك عن الرعاية هنا..."
          className={`flex-1 border rounded-xl px-4 py-3 text-xs focus:outline-none transition-all font-sans font-medium ${
            isLight 
              ? 'bg-white border-slate-200/80 hover:border-slate-350 focus:border-indigo-600 text-slate-850 placeholder:text-slate-400' 
              : 'bg-slate-950 border-slate-800 hover:border-slate-700/80 focus:border-sky-500 text-white placeholder:text-slate-500'
          }`}
          disabled={loading}
        />
        <button
          type="submit"
          className={`px-5 rounded-xl flex items-center justify-center gap-1.5 transition-all text-xs font-bold disabled:opacity-50 ${
            isLight ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/10' : 'bg-sky-600 hover:bg-sky-500 text-white'
          }`}
          disabled={!inputText.trim() || loading}
        >
          <Send className="w-3.5 h-3.5" />
          <span>Send</span>
        </button>
      </form>
    </div>
  );
}
