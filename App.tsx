
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  Heart, 
  MessageCircle, 
  Award, 
  Calendar, 
  Smile, 
  Zap, 
  ArrowLeft, 
  Share2, 
  TrendingUp, 
  Sparkles, 
  Book, 
  Clock, 
  BarChart3, 
  Download, 
  Loader2, 
  X, 
  ChevronDown, 
  Quote, 
  Flag, 
  History, 
  Trophy, 
  Activity, 
  MessageSquareQuote, 
  Filter, 
  Timer, 
  Wind, 
  Library 
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  CartesianGrid, 
  Cell 
} from 'recharts';
import * as htmlToImage from 'html-to-image';
import FileUploader from './components/FileUploader';
import VisualBackground from './components/VisualBackground';
import StatCard from './components/StatCard';
import ChatBubble from './components/ChatBubble';
import SkeletonLoader from './components/SkeletonLoader';
import { parseChatFile, getStats } from './services/chatParser';
import { ChatMessage, FilterType, MonthFilter } from './types';

const MONTHS = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];


const FAMOUS_BOOKS = [
  { title: "Diário de uma Paixão", author: "Nicholas Sparks", pages: 214, style: "text-rose-400" },
  { title: "Dom Casmurro", author: "Machado de Assis", pages: 250, style: "text-yellow-500" },
  { title: "O Pequeno Príncipe", author: "Antoine de Saint-Exupéry", pages: 96, style: "text-blue-400" },
  { title: "Harry Potter e a Pedra Filosofal", author: "J.K. Rowling", pages: 223, style: "text-red-500" },
  { title: "1984", author: "George Orwell", pages: 328, style: "text-gray-400" },
  { title: "O Senhor dos Anéis: A Sociedade do Anel", author: "J.R.R. Tolkien", pages: 576, style: "text-emerald-500" },
  { title: "Orgulho e Preconceito", author: "Jane Austen", pages: 424, style: "text-pink-400" },
  { title: "O Alquimista", author: "Paulo Coelho", pages: 208, style: "text-amber-500" }
];

const App: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [yearFilter, setYearFilter] = useState<FilterType>(FilterType.ALL);
  const [monthFilter, setMonthFilter] = useState<MonthFilter>('ALL');
  const [isLoaded, setIsLoaded] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [selectedBookIndex, setSelectedBookIndex] = useState(0);
  
  const shareCardRef = useRef<HTMLDivElement>(null);

  const handleFileLoaded = (text: string) => {
    setIsProcessing(true);
    setTimeout(() => {
      const parsed = parseChatFile(text);
      setMessages(parsed);
      setIsLoaded(true);
      setIsProcessing(false);
      setSelectedBookIndex(0);
    }, 1500);
  };

  const stats = useMemo(() => {
    if (messages.length === 0) return null;
    return getStats(messages, yearFilter, monthFilter);
  }, [messages, yearFilter, monthFilter]);

  const chartData = useMemo(() => {
    if (!stats) return [];
    if (monthFilter !== 'ALL') {
      return stats.dailyActivity.map(d => ({
        label: d.date.split('-')[2],
        count: d.count,
        fullDate: d.date
      }));
    }
    return stats.monthlyActivity;
  }, [stats, monthFilter]);

  const reset = () => {
    setMessages([]);
    setIsLoaded(false);
    setYearFilter(FilterType.ALL);
    setMonthFilter('ALL');
  };

  const estimatedPages = useMemo(() => {
    if (!stats) return 0;
    return Math.ceil(stats.totalWords / 250);
  }, [stats]);

  const bookEquivalence = useMemo(() => {
    const book = FAMOUS_BOOKS[selectedBookIndex];
    const count = estimatedPages / book.pages;
    return count < 1 ? count.toFixed(1) : Math.floor(count);
  }, [estimatedPages, selectedBookIndex]);

  const loveTotal = useMemo(() => {
    if (!stats) return 0;
    return Object.values(stats.loveCount).reduce((a: number, b) => a + (b as number), 0);
  }, [stats]);

  const sortedLoveList = useMemo(() => {
    if (!stats) return [];
    return Object.entries(stats.loveCount)
      .map(([sender, count]) => ({ sender, count: count as number }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 2); 
  }, [stats]);

  const loveComparison = useMemo(() => {
    if (sortedLoveList.length < 2) return null;
    const [first, second] = sortedLoveList;
    const diff = first.count - second.count;
    const times = second.count > 0 ? (first.count / second.count).toFixed(1) : first.count;
    return { winner: first.sender, loser: second.sender, diff, times };
  }, [sortedLoveList]);

  const senderComparison = useMemo(() => {
    if (!stats) return null;
    const sorted = (Object.entries(stats.messagesBySender) as [string, number][])
      .sort((a, b) => b[1] - a[1]);
    if (sorted.length < 2) return null;
    const [first, second] = sorted;
    return { diff: first[1] - second[1], secondName: second[0] };
  }, [stats]);

  const participantsStats = useMemo(() => {
    if (!stats) return null;
    const findSender = (query: string) => 
      Object.keys(stats.messagesBySender).find(s => s.toLowerCase().includes(query.toLowerCase()));
    
    const diasName = findSender('dias');
    const nenaName = findSender('nena');

    if (!diasName || !nenaName) return null;

    const diasTime = stats.avgResponseTimes[diasName] || 0;
    const nenaTime = stats.avgResponseTimes[nenaName] || 0;

    const formatTime = (min: number) => {
      if (min < 1) return `${Math.round(min * 60)} seg`;
      if (min < 60) return `${Math.round(min)} min`;
      const hours = Math.floor(min / 60);
      return `${hours}h ${Math.round(min % 60)}m`;
    };

    return {
      dias: { name: diasName, formatted: formatTime(diasTime) },
      nena: { name: nenaName, formatted: formatTime(nenaTime) },
      faster: diasTime < nenaTime ? diasName : nenaName
    };
  }, [stats]);

  const handleExport = async () => {
    if (!shareCardRef.current) return;
    setIsExporting(true);
    try {
      const dataUrl = await htmlToImage.toPng(shareCardRef.current, { pixelRatio: 3, backgroundColor: '#0b141a' });
      const link = document.createElement('a');
      link.download = `ZapWrapped-Resumo.png`;
      link.href = dataUrl;
      link.click();
      setShowShareModal(false);
    } catch (err) { console.error(err); } finally { setIsExporting(false); }
  };

  const nextBook = () => {
    setSelectedBookIndex((prev) => (prev + 1) % FAMOUS_BOOKS.length);
  };

  if (!isLoaded && !isProcessing) {
    return (
      <div className="min-h-screen whatsapp-bg flex flex-col items-center justify-center p-6 relative">
        <VisualBackground />
        <div className="z-10 text-center mb-12 animate-in fade-in zoom-in duration-700">
          <h1 className="text-6xl font-black mb-4 flex items-center justify-center gap-3">
            <span className="text-white">Retro<span className="whatsapp-green">ZAP</span></span>
            
          </h1>
          <p className="text-gray-400 text-xl font-medium">Sua jornada no WhatsApp em estatísticas</p>
        </div>
        <FileUploader onFileLoaded={handleFileLoaded} />
      </div>
    );
  }

  return (
    <div className="min-h-screen whatsapp-bg p-4 md:p-8 relative pb-20 overflow-x-hidden">
      <VisualBackground />
      
      <div className="max-w-7xl mx-auto flex flex-col gap-6 mb-12 z-10 relative">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 w-full">
          <div className="flex-1 flex justify-start w-full md:w-auto">
            <button onClick={reset} className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors group px-2">
              <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
              <span className="font-bold">Recomeçar</span>
            </button>
          </div>

          {!isProcessing && (
            <div className="flex bg-[#202c33] p-1 rounded-full shadow-lg border border-gray-700 order-3 md:order-2">
              {(Object.values(FilterType) as FilterType[]).map((type) => (
                <button
                  key={type}
                  onClick={() => setYearFilter(type)}
                  className={`px-4 sm:px-6 py-2 rounded-full font-bold transition-all text-xs sm:text-sm md:text-base ${
                    yearFilter === type ? 'whatsapp-green-bg text-[#0b141a]' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {type === FilterType.ALL ? 'Geral' : type}
                </button>
              ))}
            </div>
          )}

          {!isProcessing && (
            <div className="flex-1 flex justify-end w-full md:w-auto order-2 md:order-3">
              <button onClick={() => setShowShareModal(true)} className="flex items-center gap-2 px-6 py-2 border-2 border-[#00a884] text-[#00a884] font-bold rounded-full hover:bg-[#00a884] hover:text-[#0b141a] transition-all">
                <Share2 className="w-4 h-4" />
                <span className="hidden sm:inline">Compartilhar</span>
                <span className="sm:hidden">Share</span>
              </button>
            </div>
          )}
        </div>

        {!isProcessing && (
          <div className="flex justify-center w-full mt-2">
            <div className="hidden md:flex overflow-x-auto pb-2 gap-2 no-scrollbar max-w-full px-4 scroll-smooth">
              <button onClick={() => setMonthFilter('ALL')} className={`flex-shrink-0 px-5 py-2 rounded-full text-xs font-bold border transition-all ${monthFilter === 'ALL' ? 'bg-[#00a884] border-[#00a884] text-[#0b141a]' : 'bg-[#111b21] border-gray-700 text-gray-400 hover:border-gray-500'}`}>Todos os meses</button>
              {MONTHS.map((month, index) => (
                <button key={month} onClick={() => setMonthFilter(index)} className={`flex-shrink-0 px-5 py-2 rounded-full text-xs font-bold border transition-all ${monthFilter === index ? 'bg-[#00a884] border-[#00a884] text-[#0b141a]' : 'bg-[#111b21] border-gray-700 text-gray-400 hover:border-gray-500'}`}>{month}</button>
              ))}
            </div>
            <div className="md:hidden w-full max-w-sm relative px-2 mx-auto">
              <select value={monthFilter} onChange={(e) => { const val = e.target.value; setMonthFilter(val === 'ALL' ? 'ALL' : parseInt(val)); }} className="w-full bg-[#111b21] border-2 border-gray-700 text-white rounded-2xl py-3 px-4 appearance-none font-bold text-sm focus:border-[#00a884] outline-none transition-all shadow-xl">
                <option value="ALL">Visualizar: Todos os meses</option>
                {MONTHS.map((month, index) => <option key={index} value={index}>Filtrar: {month}</option>)}
              </select>
            </div>
          </div>
        )}
      </div>

      {isProcessing ? <SkeletonLoader /> : stats && (
        <div className="max-w-6xl mx-auto space-y-12 sm:space-y-20 pb-24 z-10 relative">
          
          <div className="text-center animate-in fade-in slide-in-from-bottom-4 duration-700 px-4">
            <h2 className="text-4xl md:text-7xl font-black text-white mb-4 leading-tight">
              {monthFilter !== 'ALL' ? MONTHS[monthFilter as number] : 'Sua Retrospectiva'} <br/>
              <span className="whatsapp-green tracking-tighter">
                {yearFilter === FilterType.ALL ? 'Eterna' : yearFilter}
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 px-4 sm:px-0">
            <StatCard title="O Tagarela" value={stats.topSender || 'Ninguém'} subtitle={<><div>{stats.topSenderCount.toLocaleString()} mensagens</div>{senderComparison && <div className="text-[10px] text-gray-500 mt-1 opacity-70 italic">{senderComparison.diff.toLocaleString()} a mais que {senderComparison.secondName}</div>}</>} icon={<Award className="w-10 h-10" />} />
            <StatCard title="Emoji favorito" value={stats.topEmoji || '❓'} subtitle={`Usado ${stats.topEmojiCount.toLocaleString()} vezes`} icon={<Smile className="w-10 h-10" />} />
            <StatCard title="Coração na Mão" value={loveTotal.toLocaleString()} subtitle={`Total de "te amo" detectados`} icon={<Heart className="w-10 h-10 text-pink-500 fill-pink-500" />} />
          </div>

          <section className="flex flex-col items-center justify-center py-12 sm:py-24 animate-in fade-in duration-1000 px-4">
            <div className="relative mb-12">
              <Library className="w-20 sm:w-24 h-20 sm:h-24 text-[#00a884] opacity-20 absolute -top-12 left-1/2 -translate-x-1/2" />
              <h3 className="text-yellow-500 text-2xl sm:text-3xl font-serif italic text-center">Nossa história rendeu uma biblioteca</h3>
            </div>
            
            <div className="text-center group w-full max-w-2xl">
              <div className="text-7xl sm:text-9xl font-black whatsapp-green mb-4 drop-shadow-[0_0_30px_rgba(0,168,132,0.3)] group-hover:scale-105 transition-transform">
                {estimatedPages}
              </div>
              <p className="text-gray-400 text-xl sm:text-2xl font-medium uppercase tracking-[0.2em] mb-12">páginas de memórias</p>
              
              <div className="bg-[#202c33] p-8 sm:p-12 rounded-[2.5rem] border border-gray-700 shadow-2xl relative overflow-hidden">
                <div className="absolute top-4 right-4 text-gray-700 hover:text-[#00a884] cursor-pointer transition-colors" onClick={nextBook}>
                   <TrendingUp className="w-6 h-6" />
                </div>
                
                <div className="space-y-4">
                  <p className="text-white text-base sm:text-lg font-medium leading-relaxed">
                    Isso equivale a cerca de <span className="text-[#00a884] font-black text-xl sm:text-2xl px-2">{bookEquivalence}</span> 
                    {parseFloat(bookEquivalence.toString()) > 1 ? 'diários' : 'diário'} do clássico:
                  </p>
                  <div className="space-y-1">
                    <h4 className={`text-2xl sm:text-4xl font-serif italic font-bold ${FAMOUS_BOOKS[selectedBookIndex].style} leading-tight`}>
                      "{FAMOUS_BOOKS[selectedBookIndex].title}"
                    </h4>
                    <p className="text-gray-500 text-sm font-medium uppercase tracking-widest">
                      de {FAMOUS_BOOKS[selectedBookIndex].author}
                    </p>
                  </div>
                  <button 
                    onClick={nextBook}
                    className="mt-6 inline-flex items-center gap-2 text-xs font-bold text-gray-400 hover:text-white transition-colors"
                  >
                    Comparar com outro livro <Sparkles className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          </section>
          {participantsStats && (
            <section className="animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-100 px-4 sm:px-0">
              <div className="bg-[#111b21] rounded-[2rem] p-8 border border-gray-800 shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity"><Timer className="w-48 h-48 text-[#00a884]" /></div>
                <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
                  <div className="text-center md:text-left md:w-1/3">
                    <h3 className="text-[#00a884] text-xs font-black uppercase tracking-widest mb-4">Gatilho Rápido</h3>
                    <p className="text-2xl sm:text-3xl font-black text-white leading-tight">Quem <span className="text-[#00a884]">responde</span> mais rápido?</p>
                    <div className="mt-6 inline-block bg-[#00a884]/10 border border-[#00a884]/20 px-4 py-2 rounded-full"><p className="text-[#00a884] text-xs font-bold">{participantsStats.faster} é o Flash da relação!</p></div>
                  </div>
                  <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="bg-[#162127] p-6 rounded-3xl border border-gray-800 flex flex-col items-center text-center">
                      <div className="w-10 h-10 rounded-full bg-[#00a884]/20 flex items-center justify-center text-[#00a884] font-black mb-3">D</div>
                      <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-2">Média de Dias</p>
                      <div className="text-4xl font-black text-white">{participantsStats.dias.formatted}</div>
                    </div>
                    <div className="bg-[#162127] p-6 rounded-3xl border border-gray-800 flex flex-col items-center text-center">
                      <div className="w-10 h-10 rounded-full bg-[#00a884]/20 flex items-center justify-center text-[#00a884] font-black mb-3">N</div>
                      <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-2">Média de Nena</p>
                      <div className="text-4xl font-black text-white">{participantsStats.nena.formatted}</div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          <div className="bg-[#111b21] rounded-[2rem] border border-gray-800 shadow-2xl p-6 sm:p-8 px-4 sm:px-10 overflow-hidden">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
               <div>
                  <h3 className="text-white text-xl font-bold flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-[#00a884]" /> Intensidade da Conversa
                  </h3>
                  <p className="text-gray-500 text-xs font-medium mt-1">
                    {monthFilter !== 'ALL' ? 'Visualizando volume por dia' : 'Visualizando volume por mês'}
                  </p>
               </div>
               <div className="bg-[#162127] px-4 py-2 rounded-2xl border border-gray-800">
                  <span className="text-[#00a884] font-black text-lg">{stats.totalMessages.toLocaleString()}</span>
                  <span className="text-gray-500 text-[10px] font-bold uppercase tracking-widest ml-2">Total</span>
               </div>
            </div>
            
            <div className="h-[300px] sm:h-[400px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1f2937" />
                  <XAxis 
                    dataKey="label" 
                    stroke="#4b5563" 
                    fontSize={10} 
                    tickLine={false} 
                    axisLine={false}
                    interval={monthFilter === 'ALL' ? 0 : 2}
                  />
                  <YAxis stroke="#4b5563" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(val) => val >= 1000 ? `${(val/1000).toFixed(1)}k` : val} />
                  <Tooltip 
                    cursor={{ fill: '#162127', opacity: 0.4 }}
                    contentStyle={{ backgroundColor: '#0b141a', border: '1px solid #374151', borderRadius: '16px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.5)' }}
                    itemStyle={{ color: '#00a884', fontWeight: '800' }}
                    labelStyle={{ color: '#9ca3af', marginBottom: '4px', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '1px' }}
                    formatter={(value: number) => [`${value.toLocaleString()} mensagens`, 'Volume']}
                    labelFormatter={(label) => monthFilter === 'ALL' ? `Período: ${label}` : `Dia: ${label}`}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === chartData.length - 1 ? '#00cf9d' : '#00a884'} fillOpacity={0.8} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <section className="animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200 px-4 sm:px-0">
             <div className="bg-[#111b21] rounded-[2rem] sm:rounded-[2.5rem] p-6 sm:p-10 border border-gray-800 shadow-2xl relative overflow-hidden group">
                <div className="absolute -top-10 -right-10 opacity-5 group-hover:opacity-10 transition-opacity"><MessageSquareQuote className="w-64 h-64 text-[#00a884]" /></div>
                <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-10">
                  <div className="lg:w-1/3 text-center lg:text-left">
                    <h3 className="text-gray-500 text-[10px] font-black uppercase tracking-[0.3em] mb-4 flex items-center justify-center lg:justify-start gap-2"><Quote className="w-4 h-4 text-[#00a884]" /> Nossos Refrões</h3>
                    <p className="text-2xl sm:text-3xl font-black text-white leading-tight">As <span className="text-[#00a884]">frases</span> que mais marcaram nossa conversa.</p>
                  </div>
                  <div className="flex-1 w-full space-y-4 sm:space-y-6">
                    {stats.topPhrases.length > 0 ? stats.topPhrases.map((p, i) => (
                      <div key={i} className="bg-[#162127] p-4 sm:p-6 rounded-3xl border border-gray-800 flex items-center gap-4 sm:gap-6 hover:border-[#00a884]/40 transition-all group/phrase transform hover:-translate-y-1">
                        <div className="text-3xl sm:text-4xl font-black text-gray-800 group-hover/phrase:text-[#00a884]/20 transition-colors">0{i+1}</div>
                        <div className="flex-1 min-w-0">
                          <p className="text-lg sm:text-2xl font-black text-white italic group-hover/phrase:text-[#00a884] transition-colors leading-tight truncate-multiline">"{p.phrase}"</p>
                          <p className="text-[9px] text-gray-500 font-bold uppercase tracking-widest mt-2">Repetida {p.count} vezes</p>
                        </div>
                      </div>
                    )) : <p className="text-gray-500 italic text-center py-4">Nenhuma frase marcante detectada ainda...</p>}
                  </div>
                </div>
             </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 px-4 sm:px-0">
            <div className="bg-[#111b21] rounded-[2rem] p-6 sm:p-8 shadow-2xl border border-gray-800 flex flex-col h-full">
              <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2"><Calendar className="text-[#00a884] w-5 h-5" /> Primeiras Conversas</h3>
              <div className="space-y-4 flex-1 overflow-y-auto pr-2 max-h-[500px] sm:max-h-[600px] no-scrollbar">
                {stats.firstMessages.length > 0 ? stats.firstMessages.slice(0, 10).map((msg, i) => <ChatBubble key={i} message={msg} />) : <div className="text-center py-12 text-gray-500 italic">Nada para mostrar aqui.</div>}
              </div>
            </div>

            <div className="bg-[#111b21] rounded-[2rem] p-6 sm:p-8 border border-pink-500/20 shadow-2xl relative h-full flex flex-col overflow-hidden group/lovecard">
              <div className="absolute top-0 right-0 p-8 opacity-5 group-hover/lovecard:opacity-10 transition-opacity"><Heart className="w-48 h-48 text-pink-500 fill-pink-500" /></div>
              <div className="relative z-10 mb-8 text-center sm:text-left"><h3 className="text-2xl font-black text-white flex items-center justify-center sm:justify-start gap-3"><Heart className="w-8 h-8 text-pink-500 fill-pink-500 animate-pulse" /> Dose de Amor</h3></div>
              <div className="relative z-10 space-y-8">
                {loveComparison ? (
                  <>
                    <div className="bg-[#202c33]/70 p-6 rounded-3xl border border-pink-500/30 text-center shadow-xl">
                      <Trophy className="w-10 sm:w-12 h-10 sm:h-12 text-yellow-500 mx-auto mb-3" />
                      <p className="text-gray-400 font-black uppercase tracking-[0.3em] text-[9px] mb-2">Líder Supremo</p>
                      <h4 className="text-3xl sm:text-4xl font-black text-white mb-2 truncate px-2">{loveComparison.winner}</h4>
                      <div className="inline-block px-4 sm:px-6 py-2 bg-pink-500/10 rounded-full border border-pink-500/20"><p className="text-pink-500 font-black text-[10px] sm:text-xs">{loveComparison.diff} "te amo" a mais que {loveComparison.loser}</p></div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {sortedLoveList.map((user, idx) => (
                        <div key={user.sender} className="bg-[#162127] p-5 sm:p-6 rounded-[2rem] border border-gray-800 text-center hover:border-pink-500/40 transition-all duration-300">
                          <div className={`w-10 sm:w-12 h-10 sm:h-12 rounded-full mx-auto mb-3 flex items-center justify-center font-black text-white text-lg sm:text-xl shadow-lg ${idx === 0 ? 'bg-pink-600' : 'bg-pink-400'}`}>{user.sender.charAt(0)}</div>
                          <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest truncate">{user.sender}</p>
                          <div className="text-4xl sm:text-5xl font-black text-white my-3 drop-shadow-md">{user.count}</div>
                        </div>
                      ))}
                    </div>
                  </>
                ) : <div className="text-center py-20 text-gray-500 italic flex flex-col items-center gap-4"><Heart className="w-16 h-16 opacity-10" /><p className="font-bold uppercase tracking-widest text-xs">Nenhum "te amo" detectado ainda... 🥲</p></div>}
              </div>
            </div>
          </div>


        </div>
      )}

      {/* SHARE MODAL */}
      {showShareModal && stats && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl">
          <button onClick={() => setShowShareModal(false)} className="absolute top-6 right-6 text-white hover:scale-110 transition-transform"><X className="w-8 h-8" /></button>
          <div className="flex flex-col items-center gap-6 w-full max-w-md">
            <div ref={shareCardRef} className="w-full aspect-[9/16] max-h-[80vh] bg-[#0b141a] rounded-[2.5rem] p-8 flex flex-col justify-between relative overflow-hidden border border-[#00a884]/20 shadow-2xl">
              <VisualBackground />
              <div className="relative z-10 flex justify-between items-start"><div className="bg-[#00a884] px-4 py-1.5 rounded-full"><p className="text-[10px] font-black text-[#0b141a] uppercase tracking-widest">WhatsApp Wrapped</p></div><div className="text-right"><p className="text-2xl font-black text-white">{yearFilter === FilterType.ALL ? 'Eterno' : yearFilter}</p></div></div>
              <div className="relative z-10 space-y-4">
                <div className="bg-[#111b21]/80 backdrop-blur-md p-4 rounded-3xl border border-gray-800 flex items-center gap-4"><div className="p-2 bg-[#00a884]/10 rounded-xl"><Award className="w-5 h-5 text-[#00a884]" /></div><div className="flex-1 min-w-0"><p className="text-[7px] text-gray-500 font-bold uppercase tracking-widest mb-0.5">O Tagarela</p><p className="text-sm font-black text-white truncate">{stats.topSender}</p></div></div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-[#111b21]/80 backdrop-blur-md p-4 rounded-3xl border border-gray-800 text-center"><p className="text-[7px] text-gray-500 font-bold uppercase tracking-widest mb-2">Emoji Favorito</p><div className="text-4xl mb-1">{stats.topEmoji}</div></div>
                  <div className="bg-[#111b21]/80 backdrop-blur-md p-4 rounded-3xl border border-gray-800 text-center flex flex-col justify-center"><p className="text-[7px] text-gray-500 font-bold uppercase tracking-widest mb-1">Dose de Amor</p><div className="flex items-center justify-center gap-1"><Heart className="w-3 h-3 text-pink-500 fill-pink-500" /><span className="text-lg font-black text-white">{loveTotal}</span></div></div>
                </div>
                {stats.topPhrases.length > 0 && <div className="bg-[#111b21]/80 backdrop-blur-md p-5 rounded-3xl border border-[#00a884]/10 italic text-center"><Quote className="w-4 h-4 text-[#00a884]/40 mx-auto mb-2" /><p className="text-sm font-black text-white leading-tight">"{stats.topPhrases[0].phrase}"</p></div>}
              </div>
              <div className="relative z-10 space-y-4"><div className="bg-[#00a884] p-6 rounded-[2rem] text-center shadow-[0_10px_30px_rgba(0,168,132,0.4)]"><div className="flex items-center justify-center gap-2 mb-1"><Book className="w-4 h-4 text-[#0b141a]" /><p className="text-[8px] text-[#0b141a] font-black uppercase tracking-[0.2em]">Páginas de Memórias</p></div><p className="text-5xl font-black text-[#0b141a] leading-none">{estimatedPages}</p></div><p className="text-center text-gray-700 text-[8px] font-bold uppercase tracking-[0.5em]">zapwrapped.com</p></div>
            </div>
            <button onClick={handleExport} disabled={isExporting} className="w-full bg-[#00a884] py-4 rounded-2xl font-black text-[#0b141a] flex items-center justify-center gap-2 shadow-2xl hover:scale-105 active:scale-95 transition-all">{isExporting ? <Loader2 className="animate-spin" /> : <Download className="w-5 h-5" />} BAIXAR RESUMO</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
