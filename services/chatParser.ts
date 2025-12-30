
import { ChatMessage, ChatStats, FilterType, MonthFilter, LovePeriodStats } from '../types';

const MESSAGE_REGEX = /^\[?(\d{1,2}\/\d{1,2}\/\d{2,4}),?\s(\d{1,2}:\d{2}(?::\d{2})?)(?:\s*(?:da\s+manhã|da\s+tarde|da\s+noite|da\s+madrugada|am|pm))?\]?\s*(?:-\s+)?([^:]+):\s(.*)$/i;

function getDetailedPeriod(hour: number): string {
  if (hour === 0) return 'Meia-noite';
  if (hour >= 1 && hour < 6) return 'Madrugada';
  if (hour >= 6 && hour < 12) return 'Manhã';
  if (hour === 12) return 'Meio-dia';
  if (hour >= 13 && hour < 18) return 'Tarde';
  return 'Noite';
}

const MONTH_NAMES_SHORT = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

export function parseChatFile(text: string): ChatMessage[] {
  const lines = text.split('\n');
  const messages: ChatMessage[] = [];
  let currentMessage: ChatMessage | null = null;

  for (const line of lines) {
    const match = line.match(MESSAGE_REGEX);
    
    if (match) {
      const [_, dateStr, timeStr, sender, content] = match;
      const dateParts = dateStr.split('/');
      let year = parseInt(dateParts[2]);
      if (year < 100) year += 2000;
      const timeParts = timeStr.split(':');
      const hour = parseInt(timeParts[0]);
      const minute = parseInt(timeParts[1]);
      const date = new Date(year, parseInt(dateParts[1]) - 1, parseInt(dateParts[0]), hour, minute);
      
      const cleanSender = sender.trim()
        .replace(/^[\u200B-\u200D\uFEFF]/g, '')
        .replace(/\s*(?:da\s+manhã|da\s+tarde|da\s+noite|da\s+madrugada|am|pm)$/i, '');

      currentMessage = {
        date,
        sender: cleanSender,
        content: content.trim()
      };
      messages.push(currentMessage);
    } else if (currentMessage && line.trim()) {
      currentMessage.content += '\n' + line.trim();
    }
  }
  return messages;
}

const EMOJI_REGEX = /[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F700}-\u{1F77F}\u{1F780}-\u{1F7FF}\u{1F800}-\u{1F8FF}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FA6F}\u{1FA70}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu;

export function getStats(
  messages: ChatMessage[], 
  yearFilter: FilterType, 
  monthFilter: MonthFilter
): ChatStats {
  const filteredMessages = messages.filter(m => {
    const yearMatch = yearFilter === FilterType.ALL || m.date.getFullYear().toString() === yearFilter;
    const monthMatch = monthFilter === 'ALL' || m.date.getMonth() === monthFilter;
    return yearMatch && monthMatch;
  });

  const stats: ChatStats = {
    totalMessages: filteredMessages.length,
    totalWords: 0,
    topEmoji: '',
    topEmojiCount: 0,
    topSender: '',
    topSenderCount: 0,
    topPhrases: [],
    loveCount: {},
    loveByPeriod: {},
    firstMessages: filteredMessages.slice(0, 15),
    allEmojis: {},
    messagesBySender: {},
    dailyActivity: [],
    monthlyActivity: [],
    avgResponseTimes: {}
  };

  const phraseMap: Record<string, number> = {};
  const LOVE_KEYWORDS = ['eu te amo', 'te amo', 'amo você', 'amo voce', 'i love you', 'te amo demais', 'amo vc', 'eu te amo tanto', 'te amo muito', 'te amooo'];
  const dailyCount: Record<string, number> = {};
  const monthlyCount: Record<string, number> = {};
  const MEDIA_PLACEHOLDERS = ['<mídia oculta>', 'midia oculta', 'arquivo de mídia omitido', '<arquivo de mídia omitido>'];

  const responseData: Record<string, { totalTime: number, count: number }> = {};
  let lastMsg: ChatMessage | null = null;

  filteredMessages.forEach(msg => {
    stats.totalWords += msg.content.trim().split(/\s+/).filter(w => w.length > 0).length;

    // Keys para agrupamento
    const dayKey = msg.date.toISOString().split('T')[0];
    const monthKey = `${msg.date.getFullYear()}-${String(msg.date.getMonth() + 1).padStart(2, '0')}`;
    
    dailyCount[dayKey] = (dailyCount[dayKey] || 0) + 1;
    monthlyCount[monthKey] = (monthlyCount[monthKey] || 0) + 1;

    if (msg.sender && msg.sender.length < 50) {
      stats.messagesBySender[msg.sender] = (stats.messagesBySender[msg.sender] || 0) + 1;
    }

    if (lastMsg && lastMsg.sender !== msg.sender) {
      const diffMin = (msg.date.getTime() - lastMsg.date.getTime()) / (1000 * 60);
      if (diffMin > 0 && diffMin < 720) {
        if (!responseData[msg.sender]) responseData[msg.sender] = { totalTime: 0, count: 0 };
        responseData[msg.sender].totalTime += diffMin;
        responseData[msg.sender].count += 1;
      }
    }
    lastMsg = msg;

    const emojis = msg.content.match(EMOJI_REGEX);
    if (emojis) emojis.forEach(e => stats.allEmojis[e] = (stats.allEmojis[e] || 0) + 1);

    const contentLower = msg.content.toLowerCase();
    if (LOVE_KEYWORDS.some(k => contentLower.includes(k))) {
      stats.loveCount[msg.sender] = (stats.loveCount[msg.sender] || 0) + 1;
      const period = getDetailedPeriod(msg.date.getHours());
      if (!stats.loveByPeriod[msg.sender]) stats.loveByPeriod[msg.sender] = {};
      stats.loveByPeriod[msg.sender][period] = (stats.loveByPeriod[msg.sender][period] || 0) + 1;
    }

    const cleanContent = msg.content.trim().toLowerCase();
    if (cleanContent.length > 3 && !MEDIA_PLACEHOLDERS.some(p => cleanContent.includes(p)) && !cleanContent.startsWith('http')) {
      phraseMap[cleanContent] = (phraseMap[cleanContent] || 0) + 1;
    }
  });

  Object.entries(responseData).forEach(([sender, data]) => {
    stats.avgResponseTimes[sender] = data.totalTime / data.count;
  });

  stats.dailyActivity = Object.entries(dailyCount)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, count]) => ({ date, count }));

  stats.monthlyActivity = Object.entries(monthlyCount)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([key, count]) => {
      const [year, month] = key.split('-');
      return {
        label: `${MONTH_NAMES_SHORT[parseInt(month) - 1]}/${year.slice(2)}`,
        count,
        rawDate: key
      };
    });

  const emojiEntries = Object.entries(stats.allEmojis).sort((a, b) => b[1] - a[1]);
  if (emojiEntries[0]) { stats.topEmoji = emojiEntries[0][0]; stats.topEmojiCount = emojiEntries[0][1]; }

  const senderEntries = Object.entries(stats.messagesBySender).sort((a, b) => b[1] - a[1]);
  if (senderEntries[0]) { stats.topSender = senderEntries[0][0]; stats.topSenderCount = senderEntries[0][1]; }

  stats.topPhrases = Object.entries(phraseMap).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([phrase, count]) => ({ phrase, count }));

  return stats;
}
