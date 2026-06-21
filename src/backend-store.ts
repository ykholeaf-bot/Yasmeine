import fs from 'fs';
import path from 'path';

export interface Member {
  name: string;
  code: string;
  role: 'Member' | 'Leader' | 'Head';
  rank: 'S-Tier' | 'A-Tier' | 'B-Tier' | 'C-Tier';
  group: 'Market Research' | 'Sponsorship' | 'Media BD' | 'General BD';
  points: number;
  linkedin: string;
  phone: string;
}

export interface ActiveTask {
  title: string;
  description: string;
  deadline: string;
  video_url: string;
}

export interface GameSettings {
  sponsor_type: string;
  language: string;
  persona_desc: string;
}

export interface GameReport {
  id: string;
  member: string;
  date: string;
  sponsor: string;
  last_outcome: string;
  status: 'Won' | 'Lost';
  score: number;
  feedback: string;
}

export interface Suggestion {
  id: string;
  user: string;
  text: string;
  createdAt: string;
}

export interface DBState {
  members: Record<string, Member>;
  activeTask: ActiveTask;
  gameSettings: GameSettings;
  reports: GameReport[];
  suggestions: Suggestion[];
}

const DEFAULT_STATE: DBState = {
  members: {
    'Yasmine Kholeaf': {
      name: 'Yasmine Kholeaf',
      code: 'SPE-BD-7777',
      role: 'Head',
      rank: 'S-Tier',
      group: 'General BD',
      points: 2500,
      linkedin: 'https://linkedin.com/in/yamine-kholeaf',
      phone: '+201000000000'
    },
    'Alaa Kholeaf': {
      name: 'Alaa Kholeaf',
      code: 'SPE-BD-8888',
      role: 'Leader',
      rank: 'A-Tier',
      group: 'Sponsorship',
      points: 1200,
      linkedin: '',
      phone: ''
    },
    'Ahmed Salem': {
      name: 'Ahmed Salem',
      code: 'SPE-BD-4123',
      role: 'Member',
      rank: 'B-Tier',
      group: 'Market Research',
      points: 450,
      linkedin: '',
      phone: ''
    }
  },
  activeTask: {
    title: 'Sponsorship Prospecting',
    description: 'استخراج 20 شركة بترول وطاقة مهتمة برعاية حدث PACE 2026. الرجاء كتابة البيانات كاملة في ملف إكسل ورفعها هنا للتحقق.',
    deadline: '2026-06-30',
    video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
  },
  gameSettings: {
    sponsor_type: 'Technical Sponsor (شركة تدريب واستشارات بترولية)',
    language: 'العربية',
    persona_desc: 'مدير تسويق ذكي وعملي للغاية ومحترف في شؤون البترول بمصر، يركز جداً على عدد الطلاب المستفيدين الفعليين والعائد على الاستثمار، يكره الأساليب التقليدية والكلام الإنشائي.'
  },
  reports: [
    {
      id: 'log-1',
      member: 'Alaa Kholeaf',
      date: '2026-06-20T14:30:00Z',
      sponsor: 'Technical Sponsor (شركة تدريب واستشارات بترولية)',
      last_outcome: 'Won are deal with 80% ROI consensus.',
      status: 'Won',
      score: 85,
      feedback: 'أسلوب محترم وتفاوض واقعي مع طرح فكرة الفائدة المتبادلة بالشكل المناسب.'
    }
  ],
  suggestions: [
    {
      id: 'sug-1',
      user: 'Ahmed Salem',
      text: 'تنظيم ورشة عمل مصغرة بالتعاون مع شركات التدريب البترولية لتعريف الأعضاء بكيفية صياغة البروبوزال الفعلي.',
      createdAt: '2026-06-21T09:00:00Z'
    },
    {
      id: 'sug-2',
      user: 'Alaa Kholeaf',
      text: 'إضافة باقة رعاية جديدة تركز على توفير باقات إنترنت مجانية للطلبة في الفعاليات الكبيرة بالتعاون مع شركات الاتصالات.',
      createdAt: '2026-06-21T09:15:00Z'
    }
  ]
};

const DB_PATH = path.join(process.cwd(), 'src', 'db.json');

class Database {
  private state: DBState = DEFAULT_STATE;

  constructor() {
    this.load();
  }

  private load() {
    try {
      if (fs.existsSync(DB_PATH)) {
        const data = fs.readFileSync(DB_PATH, 'utf-8');
        this.state = JSON.parse(data);
        console.log('Database loaded successfully from ' + DB_PATH);
      } else {
        this.save();
        console.log('Initialized default database at ' + DB_PATH);
      }
    } catch (e) {
      console.error('Error loading database, resetting to default:', e);
      this.state = DEFAULT_STATE;
    }
  }

  save() {
    try {
      const dir = path.dirname(DB_PATH);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(DB_PATH, JSON.stringify(this.state, null, 2), 'utf-8');
    } catch (e) {
      console.error('Error saving database:', e);
    }
  }

  getState(): DBState {
    return this.state;
  }

  getMembers(): Record<string, Member> {
    return this.state.members;
  }

  getMember(name: string): Member | undefined {
    return this.state.members[name];
  }

  addMember(name: string, member: Member) {
    this.state.members[name] = member;
    this.save();
  }

  updateMember(name: string, updates: Partial<Member>) {
    if (this.state.members[name]) {
      this.state.members[name] = { ...this.state.members[name], ...updates };
      this.save();
    }
  }

  getActiveTask(): ActiveTask {
    return this.state.activeTask;
  }

  updateActiveTask(task: ActiveTask) {
    this.state.activeTask = task;
    this.save();
  }

  getGameSettings(): GameSettings {
    return this.state.gameSettings;
  }

  updateGameSettings(settings: GameSettings) {
    this.state.gameSettings = settings;
    this.save();
  }

  getReports(): GameReport[] {
    return this.state.reports;
  }

  addReport(report: GameReport) {
    this.state.reports.unshift(report);
    this.save();
  }

  getSuggestions(): Suggestion[] {
    return this.state.suggestions;
  }

  addSuggestion(suggestion: Suggestion) {
    this.state.suggestions.unshift(suggestion);
    this.save();
  }
}

export const db = new Database();
