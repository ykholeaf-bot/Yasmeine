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

export interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}
