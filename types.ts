
export interface ChatMessage {
  date: Date;
  sender: string;
  content: string;
  isSystem?: boolean;
}

export interface DailyActivity {
  date: string;
  count: number;
}

export interface MonthlyActivity {
  label: string;
  count: number;
  rawDate: string; // Para ordenação
}

export interface PhraseItem {
  phrase: string;
  count: number;
}

export interface LovePeriodStats {
  [period: string]: number;
}

export interface ChatStats {
  totalMessages: number;
  totalWords: number;
  topEmoji: string;
  topEmojiCount: number;
  topSender: string;
  topSenderCount: number;
  topPhrases: PhraseItem[];
  loveCount: Record<string, number>;
  loveByPeriod: Record<string, LovePeriodStats>;
  firstMessages: ChatMessage[];
  allEmojis: Record<string, number>;
  messagesBySender: Record<string, number>;
  dailyActivity: DailyActivity[];
  monthlyActivity: MonthlyActivity[];
  avgResponseTimes: Record<string, number>; // em minutos
}

export enum FilterType {
  ALL = 'ALL',
  Y2024 = '2024',
  Y2025 = '2025'
}

export type MonthFilter = number | 'ALL';
