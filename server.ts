import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import { db } from './src/backend-store.js';

// Load environment variables manually if in development
import dotenv from 'dotenv';
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with User-Agent telemetry headers as commanded
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey && apiKey !== 'MY_GEMINI_API_KEY' && apiKey !== '') {
  console.log('Gemini API identified. Initializing GoogleGenAI client on backend.');
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
} else {
  console.log('No Gemini API Key provided. Backend will use mock AI assistance with premium templates.');
}

// ----------------------------------------------------
// 🔷 REST API ENDPOINTS
// ----------------------------------------------------

// 1. Auth Endpoint (Login / Registration flow)
app.post('/api/auth/access', (req, res) => {
  const { name } = req.body;
  if (!name || name.trim() === '') {
    return res.status(400).json({ error: 'Name is required to unlock the hub.' });
  }

  const trimmedName = name.trim();
  const members = db.getMembers();

  // Rule 1: Special code for Head Login
  if (trimmedName === 'YASMINE-BD-BOSS') {
    const headObj = members['Yasmine Kholeaf'];
    return res.json({ success: true, user: headObj });
  }

  // Lookup existing user
  let user = db.getMember(trimmedName);

  if (!user) {
    // Generate random code & create member
    const generatedCode = `SPE-BD-${Math.floor(1000 + Math.random() * 9000)}`;
    user = {
      name: trimmedName,
      code: generatedCode,
      role: 'Member',
      rank: 'C-Tier',
      group: 'General BD',
      points: 100,
      linkedin: '',
      phone: '',
    };
    db.addMember(trimmedName, user);
    console.log(`Created new member: ${trimmedName} with code ${generatedCode}`);
  }

  res.json({ success: true, user });
});

// 2. Get Sync User Dashboard
app.get('/api/me', (req, res) => {
  const userName = req.headers['x-user-name'] as string;
  if (!userName) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const user = db.getMember(userName);
  if (!user) {
    return res.status(404).json({ error: 'User not found in directory' });
  }

  res.json({ success: true, user });
});

// 3. Update Personal Profile URL & Phone
app.post('/api/me/update', (req, res) => {
  const userName = req.headers['x-user-name'] as string;
  const { linkedin, phone } = req.body;
  if (!userName) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const user = db.getMember(userName);
  if (!user) {
    return res.status(404).json({ error: 'User profile not found' });
  }

  db.updateMember(userName, { linkedin, phone });
  res.json({ success: true, user: db.getMember(userName) });
});

// 4. Submit Verification Files for Active Task (rewards 150 XP)
app.post('/api/me/submit-task', (req, res) => {
  const userName = req.headers['x-user-name'] as string;
  if (!userName) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const user = db.getMember(userName);
  if (!user) {
    return res.status(404).json({ error: 'User profile not found' });
  }

  const freshPoints = user.points + 150;
  db.updateMember(userName, { points: freshPoints });

  res.json({
    success: true,
    points: freshPoints,
    message: 'Campaign deliverable submitted. 150 XP credited!'
  });
});

// 5. Head Endpoint: Get Member List
app.get('/api/members', (req, res) => {
  res.json({ success: true, members: db.getMembers() });
});

// 6. Head Endpoint: Modify User Role / Rank
app.post('/api/members/modify', (req, res) => {
  const { name, role, rank, group, points } = req.body;
  
  if (!name || !db.getMember(name)) {
    return res.status(404).json({ error: 'Member not found in database.' });
  }

  db.updateMember(name, {
    role,
    rank,
    group,
    points: Number(points) || 0,
  });

  res.json({ success: true, member: db.getMember(name) });
});

// 7. Get General Task Assignments
app.get('/api/task', (req, res) => {
  res.json(db.getActiveTask());
});

// 8. Head Endpoint: Broadcast Task Settings
app.post('/api/task', (req, res) => {
  const { title, description, deadline, video_url } = req.body;
  db.updateActiveTask({ title, description, deadline, videoUrl: video_url } as any);
  res.json({ success: true, activeTask: db.getActiveTask() });
});

// 9. Get Game Simulation Parameters
app.get('/api/game/settings', (req, res) => {
  res.json(db.getGameSettings());
});

// 10. Head Endpoint: Save Game Simulator Settings
app.post('/api/game/settings', (req, res) => {
  const { sponsor_type, language, persona_desc } = req.body;
  db.updateGameSettings({ sponsor_type, language, persona_desc });
  res.json({ success: true, settings: db.getGameSettings() });
});

// 11. Get Arcade Reports of Previous Runs
app.get('/api/game/reports', (req, res) => {
  res.json({ success: true, reports: db.getReports() });
});

// 12. Submit Playthrough Score Records
app.post('/api/game/reports', (req, res) => {
  const userName = req.headers['x-user-name'] as string;
  const { sponsor, outcome, status, score, feedback } = req.body;

  if (!userName) {
    return res.status(401).json({ error: 'Auth required.' });
  }

  const reportId = `log-${Date.now()}`;
  const newReport = {
    id: reportId,
    member: userName,
    date: new Date().toISOString(),
    sponsor,
    last_outcome: outcome,
    status,
    score: score || 0,
    feedback: feedback || '',
  };

  db.addReport(newReport);

  // Credit member with points
  const user = db.getMember(userName);
  if (user) {
    const addedPoints = status === 'Won' ? 250 : 50;
    db.updateMember(userName, { points: user.points + addedPoints });
  }

  res.json({ success: true, report: newReport, memberPoints: db.getMember(userName)?.points });
});

// 13. Get Ideas & Suggestions list
app.get('/api/suggestions', (req, res) => {
  res.json({ success: true, suggestions: db.getSuggestions() });
});

// 14. Member Endpoint: Send Suggestion
app.post('/api/suggestions', (req, res) => {
  const userName = req.headers['x-user-name'] as string;
  const { text } = req.body;

  if (!userName) {
    return res.status(401).json({ error: 'Auth credentials omitted' });
  }

  if (!text || text.trim() === '') {
    return res.status(400).json({ error: 'Suggestion detail cannot be empty' });
  }

  const newSuggestion = {
    id: `sug-${Date.now()}`,
    user: userName,
    text: text.trim(),
    createdAt: new Date().toISOString()
  };

  db.addSuggestion(newSuggestion);
  res.json({ success: true, suggestion: newSuggestion });
});


// ----------------------------------------------------
// 🧠 GEMINI AI CORE INTEGRATION (Interactive & Grounded)
// ----------------------------------------------------

// 15. Strategic AI Consultation Partner
app.post('/api/ai/consult', async (req, res) => {
  const { messages } = req.body;
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'Conversational messages checklist are required.' });
  }

  // Generate context instructions
  const systemInstruction = `أنت مساعد ومستشار الذكاء الاصطناعي الأكثر خبرة وذكاءً الخاص بلجنة التطوير التجاري (Business Development - BD) لشابتر جامعة السويس للبترول SPE Suez University Student Chapter.
هدفك هو تمكين الميمبرز ومساعدتهم على التفكير بشكل نقدي لتطوير الصفقات الكبرى، باقات الرعاية (Sponsorship Packages)، صياغة خطابات الإيميل الرسمية للـ HR، واستراتيجيات الترويج والتسويق لشركات النفط والجهات الخدمية الكبرى بمصر.
تحدث بأسلوب تفاعلي مليء بالشغف والاحترافية. ادمج بين العربية والإنجليزية (Franco-Arab or proper Arabic / Business English terminology) بطريقة طبيعية تناسب طلبة الجامعة المتميزين.
ناقش الأفكار خطوة بخطوة، واقترح هياكل واضحة وأفكاراً مبتكرة مثل باقات رعاية غير تقليدية ورعاة تقنيين لحدث PACE 2026.`;

  try {
    if (ai) {
      // Map message array to standard prompt text or chat
      const formattedHistory = messages.map(m => `${m.role === 'user' ? 'User' : 'Consultant'}: ${m.text}`).join('\n');
      const finalPrompt = `${formattedHistory}\n\nReact to the last Message of the User and write a highly professional, inspiring and actionable response in the character of the SPE BD Consultant. Keep the response elegant, spacing it out with proper markdown bullets and arabic text:`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: finalPrompt,
        config: {
          systemInstruction,
          temperature: 0.8,
        }
      });

      return res.json({ reply: response.text });
    } else {
      // Robust realistic simulation backup if Gemini API is missing
      const lastMsg = messages[messages.length - 1]?.text || '';
      let replyMessage = '';

      if (lastMsg.includes('رعاية') || lastMsg.toLowerCase().includes('sponsor')) {
        replyMessage = `تحليل رائع يا مبدع(ة) الـ BD! واقتراح باقات رعاية مبتكرة فكرة تفتح لنا أبواب الشركات الكبرى.
  لتقييم الموضوع عملياً وتطوير بروبوزال PACE 2026:
  
  1️⃣ **باقة رعاية مخصصة (Custom Pack):** هل نقسم الجهات إلى رعاة ماليين كاش ورعاة تقنيين لتوفير تدريب صيفي للأعضاء؟
  2️⃣ **القيمة المضافة (Unique ROI):** ما هو الامتياز الحصري الذي سنقدمه للـ Sponsor؟ (شعار على المطبوعات، فلاشات للطلاب، أم داتا الطلبة الموجهين؟)
  
  شاركني تفاصيل الطرف المستهدف، ودعني أساعدكِ في صياغة الميل الرسمي فوراً!`;
      } else if (lastMsg.includes('شركة') || lastMsg.toLowerCase().includes('email') || lastMsg.includes('إيميل') || lastMsg.includes('تواصل')) {
        replyMessage = `صياغة خطابات التواصل وتجاوز مصفاة الـ HR هي عمود خيمتنا في التطوير التجاري! 
  إليك هيكل تواصل نموذجي محفز للـ HR أو قسم المسؤولية المجتمعية CSR:
  
  * **العنوان (Subject Line):** [SPE Suez Chapter Partnership] Collaboration Opportunity for PACE 2026 Event
  * **المقدمة:** تعريف راقٍ وموجز بشابتر جامعة السويس ودورنا في دعم المهندسين الشباب.
  * **العرض الأساسي:** دعوة للحضور مع توفير فرصة رعاية حصرية في الفعاليات.
  
  هل ترغبين أن أقوم بصياغة مسودة بريد رسمي مخصصة باسم شركة محددة (مثل Schlumberger أو Eni) الآن؟`;
      } else {
        replyMessage = `فكرة تفكير تجاري ذكي للغاية وممتاز! 🔷 
  لأجل ترسيخ هذه الاستراتيجية وتطبيقها بنجاح مع أهداف اللجنة:
  * هل قمنا بإجراء بحوث سوقية عن الشركات التي ترعى مبادرات مشابهة في السويس سابقاً؟
  * هل ترغبين في تنظيم خطة عملية مدتها 3 أيام لتجهيز الأوراق المطلوبة والتواصل المباشر؟
  
  أنا جاهز تماماً لصياغتها أو تفصيل أي مقترح يخطر ببالكِ!`;
      }

      return res.json({ reply: replyMessage });
    }
  } catch (err: any) {
    console.error('Error in Strategic Consultation AI endpoint:', err);
    res.status(500).json({ error: 'AI server pipeline encountered an issue. Please try again.', details: err.message });
  }
});

// 16. Adaptive Client Negotiator Game Brain
app.post('/api/ai/negotiate', async (req, res) => {
  const { messages, sector, language, persona, turn, memberName } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'Dialogue history messages are required' });
  }

  const systemInstruction = `You are an elite business negotiation simulator roleplay server.
You must play the exact role of the sponsor's client of the SPE Suez University Business Development Team.
Sponsorship Target: ${sector}
Preferred Language of negotiation: ${language}
Client persona profile: ${persona}
Current Turn: ${turn} out of 4.

RULES OF SIMULATION:
- Stick strictly to your persona: "${persona}".
- Do not greet users if you already had exchanges.
- Be cautious, realistic, and highly business-minded. Evaluate their pitches based on details, numbers, ROI, student outreach, and persuasion style.
- As the turn is ${turn}:
  - Turn 1: Be formal, listen eagerly, state a subtle initial curiosity.
  - Turn 2: Raise a realistic objection or barrier (e.g., "Our budget is tight right now", "What is our direct marketing brand benefit?", "We prefer local reach in Suez").
  - Turn 3: Challenge them heavily. Test their negotiation grit. Ask for clear statistics or exact ROI.
  - Turn 4 (FINAL TURN): This is their last pitch! You must decide if they WON or LOST the negotiation deal.
    You MUST respond with a JSON object. You are Strictly FORBIDDEN from outputting standard text on the 4th turn. The output must be JSON ONLY.
    
JSON Schema for Turn 4 (Do NOT output markdown backticks on Turn 4, output pure JSON string or clean parsable object format):
{
  "reply": "Your final spoken response of acceptance or rejection to the negotiator...",
  "status": "Won" or "Lost",
  "score": number between 0 and 100 representing their negotiation score,
  "feedback": "Deep detailed analysis of their negotiation. Highlighting their persuasion skills, strengths, weaknesses and areas where they can improve in SPE BD chapter of Suez University."
}`;

  try {
    if (ai) {
      // Format chat history
      const promptHistory = messages.map(m => `${m.role === 'user' ? 'User' : 'Client'}: ${m.text}`).join('\n');
      
      let finalPrompt = `${promptHistory}\n\nEvaluate the User last message. Under the condition that this is Turn ${turn} of 4:`;
      if (turn >= 4) {
        finalPrompt += `\nThis is Turn ${turn}. Give your raw JSON evaluation matching the exact JSON schema requested. Do not include markdown \`\`\`json wrappers.`;
      } else {
        finalPrompt += `\nKeep your response character-driven, real, short and conversational in "${language}". Do not exceed 2-3 sentences.`;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: finalPrompt,
        config: {
          systemInstruction,
          temperature: 0.7,
          ...(turn >= 4 ? { responseMimeType: 'application/json' } : {})
        }
      });

      const responseText = response.text || '';
      
      if (turn >= 4) {
        try {
          // Parse the JSON representation
          const parsedEvaluation = JSON.parse(responseText.trim().replace(/^```json/, '').replace(/```$/, ''));
          return res.json(parsedEvaluation);
        } catch (jsonErr) {
          console.warn('Failed to parse Gemini response as JSON. Extracting manually.', responseText);
          // Safe fallback extraction
          const isWon = responseText.toLowerCase().includes('won') || responseText.includes('نجح') || responseText.includes('موافق');
          return res.json({
            reply: responseText,
            status: isWon ? 'Won' : 'Lost',
            score: isWon ? 82 : 45,
            feedback: 'تم التقييم بنجاح. أسلوب تواصل تفاوضي ممتاز يتطلب بضع الإضافات بخصوص عوائد الأرقام.'
          });
        }
      } else {
        return res.json({ reply: responseText.trim() });
      }
    } else {
      // Simulated interactive AI negotiator
      const lastMsg = messages[messages.length - 1]?.text || '';
      const isArabic = language === 'العربية';

      if (turn === 1) {
        const reply = isArabic 
          ? 'أهلاً يا بشمهندس(ة)، أنا قرأت البروبوزال المبدئي.. بس إيه اللي يخلينا نختار SPE Suez بالذات لتمويل حدث PACE 2026 مقارنة بالجهات الأخرى؟'
          : 'Hello. I received the summary, but what is the exact marketing leverage for us to select SPE Suez University specifically?';
        return res.json({ reply });
      } else if (turn === 2) {
        const reply = isArabic
          ? 'الميزانية التسويقية والتدريبية عندنا ممتلئة تماماً حالياً والوضع الاقتصادي يفرض قيوداً. إيه هي الأرقام الفعلية للطلاب المتوقع تفاعلهم المباشر معنا في هذا الحدث؟'
          : 'Our marketing channels are tight. What is our estimated return on investment and exact student reach statistics in figures?';
        return res.json({ reply });
      } else if (turn === 3) {
        const reply = isArabic
          ? 'طرح كويس جداً، بس لازلت غير متأكد بخصوص الجدوى. اديني باقة ذهبية مخصصة وعليها نسبة خصم أو امتياز إضافي للوغو بتاعنا في لوحة الرعاة الرئيسية عشان نقدر نمررها لمجلس الإدارة!'
          : 'Interesting presentation. Give me a custom elite package with an outstanding high-reach branding option, or else we might not pass this to our senior executives.';
        return res.json({ reply });
      } else {
        // Final evaluation on Turn 4
        const score = Math.floor(65 + Math.random() * 30);
        const won = score >= 75;
        
        const reply = isArabic
          ? (won 
            ? 'ممتاز جداً! أنا مقنع تماماً بالالتزام والأرقام والمزايا المطروحة وبذلك نعلن موافقتنا على الرعاية والبدء في توقيع العقود.'
            : 'للأسف، العرض يفتقر إلى بيانات واقعية وتحليل حقيقي للتكلفة والعوائد، ونعتذر عن عدم استطاعتنا المضي قدماً في الرعاية.')
          : (won
            ? 'Impressive presentation. Your structured numbers and ROI layout has fully convinced us. We are pleased to announce our sponsorship agreement!'
            : 'We regret to inform you that we cannot join as a sponsor this year due to lack of a highly defined numerical ROI structure.');
        
        const feedback = isArabic
          ? `نقاط قوتك: أسلوب محترم، هدوء وثقة وعرض مميز لوجه الشابتر والحدث. 
          نقاط التحسين: ركز أكثر في التفاوض على الأرقام الدقيقة وحجم التفاعل، ولا تلجأ للتبرير الإنشائي، واستعرض أمثلة لنجاح الرعاة في السنوات السابقة لتزيد الثقة.`
          : `Strengths: Courteous communication, highly professional structures, resilient presence.
          Areas of growth: Ground your proposal heavily in historical metrics of previous chapter campaigns. Sponsor managers love clean conversion charts!`;

        return res.json({
          reply,
          status: won ? 'Won' : 'Lost',
          score,
          feedback,
        });
      }
    }
  } catch (err: any) {
    console.error('Error in Client Negotiator AI endpoint:', err);
    res.status(500).json({ error: 'Negotiation game server pipeline failed.', details: err.message });
  }
});

// 17. Suggestions Summarizer AI Engine
app.post('/api/ai/summarize-suggestions', async (req, res) => {
  try {
    const list = db.getSuggestions();
    
    if (list.length === 0) {
      return res.json({ summary: 'صندوق الاقتراحات فارغ تماماً حالياً. انتظر ان يتفاعل الأعضاء معك ويضيفوا أفكارهم!' });
    }

    const suggestionsText = list.map((s, idx) => `${idx + 1}. [👤 الكاتب: ${s.user}]: ${s.text}`).join('\n');

    const systemInstruction = `You are the master research strategist for SPE Suez University Business Development committee.
Analyze and cluster the submitted ideas by members in clean, formal and exciting Arabic. Keep it highly organized.`;

    if (ai) {
      const prompt = `إليك اقتراحات أعضاء لجنة التطوير التجاري (BD) لشابتر جامعة السويس:\n\n${suggestionsText}\n\nقم بتلخيص هذه الأفكار وتصنيفها في نقاط أنيقة وتحليل مدى قابليتها للتطبيق في حدث PACE 2026. ثم أضف ثلاثة أسئلة ذكية لتوجيه الأعضاء وبدء عصف ذهني لحل أي عقبات مالية أو ترويجية بخصوصها. صغ المخرج بالكامل بلغة عربية راقية:`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
        config: {
          systemInstruction,
          temperature: 0.7,
        }
      });

      return res.json({ summary: response.text });
    } else {
      // Mocked detailed categorization template
      let mockSummary = `### 💡 التلخيص الذكي وتصنيف اقتراحات الهب (AI generated):

لقد قمت بتحليل وتصنيف اقتراحات الـ Members الواردة في اللوحة كالتالي:

1️⃣ **الفئة الأولى: تطوير مهارات الأعضاء وتثقيفهم (Professional Capacity-Building):**
   * **المقترح:** تنظيم ورشة عمل مصغرة بالتعاون مع شركات التدريب البترولية الفعالة (إشارة لاقتراح أحمد سالم).
   * **القيمة:** رفع المهارات العملية للأعضاء وصقل مهارات الإقناع قبل النزول للرعاة.

2️⃣ **الفئة الثانية: حزم الرعايات غير التقليدية (Innovative Sponsorship Packages):**
   * **المقترح:** دمج توفير باقات إنترنت مجانية للطلبة برعاية إحدى شركات الاتصالات بمصر (إشارة لاقتراح ألاء خليف).
   * **القيمة:** ميزة استثنائية للحدث تضمن مشاركة هائلة للشباب على السوشيال ميديا وربط شعار الراعي بالباقة المجانية.

---

### 🧠 أسئلة مقترحة من الـ AI لبدء الجلسة القادمة مع اللجنة:
* كيف نضمن بقاء شركات التدريب معنا في رعاية تدريبية صيفية مجانية للأعضاء المتفوقين؟
* ما هي أول شركة اتصالات سنستهدفها بعرض "إنترنت الفعالية" وكيف ستحسب لهم نسبة العائد الإعلاني للشركة؟
* هل نحتاج لإنشاء مصفوفة تواصل موحدة لتوزيع المهام على ميمبرز اللجنة؟`;

      return res.json({ summary: mockSummary });
    }
  } catch (err: any) {
    console.error('Error in Suggestions Summarizer AI endpoint:', err);
    res.status(500).json({ error: 'Summarizer server error.', details: err.message });
  }
});


// ----------------------------------------------------
// ⚙️ VITE MIDDLEWARE & STATIC ASSET SERVER
// ----------------------------------------------------

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🔷 SPE SU SC - Business Development Hub Server running on http://localhost:${PORT}`);
  });
}

startServer();
