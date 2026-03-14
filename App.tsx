import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { 
  ChevronRight, 
  RotateCcw, 
  CheckCircle2, 
  XCircle, 
  BookOpen, 
  Trophy,
  ArrowLeft,
  GraduationCap,
  Info,
  Layers,
  Filter,
  Zap,
  Star,
  Globe,
  MapPin,
  Compass,
  History,
  Search
} from 'lucide-react';
import { questions, Question } from './data/questions';

// --- Types ---
type ViewState = 'landing' | 'quiz' | 'result';

// --- Helpers ---
const getCategoryConfig = (category: string) => {
  switch (category) {
    case '世界遺産の基礎知識':
      return { icon: <BookOpen size={20} />, color: 'blue', bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-100' };
    case '日本の遺産':
      return { icon: <MapPin size={20} />, color: 'rose', bg: 'bg-rose-50', text: 'text-rose-600', border: 'border-rose-100' };
    case 'アジア・オセアニアの遺産':
      return { icon: <Compass size={20} />, color: 'emerald', bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-100' };
    case 'ヨーロッパ・ロシアの遺産':
      return { icon: <Globe size={20} />, color: 'indigo', bg: 'bg-indigo-50', text: 'text-indigo-600', border: 'border-indigo-100' };
    case 'アフリカ・アメリカの遺産':
      return { icon: <History size={20} />, color: 'amber', bg: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-100' };
    default:
      return { icon: <Globe size={20} />, color: 'gray', bg: 'bg-gray-50', text: 'text-gray-600', border: 'border-gray-100' };
  }
};

const HighlightedText = ({ text }: { text: string }) => {
  // Simple regex to bold text inside 「」 or 『』
  const parts = text.split(/([「」『』])/);
  let isHighlighted = false;
  
  return (
    <>
      {parts.map((part, i) => {
        if (part === '「' || part === '『') {
          isHighlighted = true;
          return <span key={i} className="text-blue-600 font-bold">{part}</span>;
        }
        if (part === '」' || part === '』') {
          isHighlighted = false;
          return <span key={i} className="text-blue-600 font-bold">{part}</span>;
        }
        return isHighlighted ? (
          <span key={i} className="bg-blue-50 text-blue-700 font-bold px-0.5 rounded">{part}</span>
        ) : (
          <span key={i}>{part}</span>
        );
      })}
    </>
  );
};

// --- Components ---

const ProgressBar = ({ current, total }: { current: number; total: number }) => (
  <div className="w-full bg-black/5 h-1.5 rounded-full overflow-hidden mb-8">
    <motion.div 
      className="bg-blue-600 h-full"
      initial={{ width: 0 }}
      animate={{ width: `${(current / total) * 100}%` }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    />
  </div>
);

const FlipCard = ({ 
  question, 
  onAnswer, 
  isFlipped, 
  setIsFlipped,
  selectedAnswer,
  setSelectedAnswer
}: { 
  question: Question; 
  onAnswer: (isCorrect: boolean) => void;
  isFlipped: boolean;
  setIsFlipped: (flipped: boolean) => void;
  selectedAnswer: string | null;
  setSelectedAnswer: (answer: string | null) => void;
}) => {
  const [isShaking, setIsShaking] = useState(false);

  const [imageSeed, setImageSeed] = useState(0);

  const refreshImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setImageSeed(prev => prev + 1);
  };

  const googleSearchUrl = `https://www.google.com/search?q=${encodeURIComponent(question.question.split('について')[0] || question.imageKeyword.replace(/-/g, ' '))}&tbm=isch`;

  const handleOptionClick = (option: string) => {
    if (selectedAnswer) return;
    setSelectedAnswer(option);
    
    const isCorrect = option === question.correctAnswer;
    if (!isCorrect) {
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 500);
    }
    
    setIsFlipped(true);
    onAnswer(isCorrect);
  };

  const config = getCategoryConfig(question.category);

  return (
    <motion.div 
      className="relative w-full max-w-4xl h-[600px] sm:h-[800px] perspective-2000 group"
      animate={isShaking ? { x: [-10, 10, -10, 10, 0] } : {}}
      transition={{ duration: 0.4 }}
    >
      <motion.div
        className="w-full h-full relative preserve-3d"
        initial={false}
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.8, type: "spring", stiffness: 200, damping: 25 }}
      >
        {/* Front Side */}
        <div className="absolute inset-0 backface-hidden bg-white rounded-[3rem] p-10 sm:p-16 shadow-2xl shadow-black/5 border border-black/5 flex flex-col overflow-y-auto">
          <div className="flex items-center justify-between mb-10">
            <div className="flex items-center gap-3">
              <span className={`px-4 py-1.5 ${config.bg} ${config.text} text-xs font-bold rounded-full tracking-widest uppercase flex items-center gap-2 shadow-sm`}>
                {config.icon} 第{question.round}回
              </span>
              <span className="px-4 py-1.5 bg-gray-50 text-gray-400 text-xs font-bold rounded-full tracking-widest uppercase">
                {question.category}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={refreshImage}
                className="p-2 hover:bg-gray-100 rounded-full text-gray-400 transition-colors"
                title="画像を更新"
              >
                <RotateCcw size={16} />
              </button>
              <span className="text-gray-300 text-sm font-medium">ID: {question.id}</span>
            </div>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 leading-tight mb-12">
            {question.question}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-auto">
            {question.options.map((option, idx) => (
              <button
                key={idx}
                onClick={() => handleOptionClick(option)}
                className="w-full text-left p-6 rounded-3xl border border-gray-100 hover:border-blue-500 hover:bg-blue-50/50 transition-all duration-300 group/btn bg-gray-50/30"
              >
                <div className="flex items-center gap-5">
                  <span className="w-10 h-10 flex items-center justify-center rounded-2xl bg-white shadow-sm text-gray-400 group-hover/btn:bg-blue-600 group-hover/btn:text-white text-lg font-bold transition-all duration-300">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="text-gray-700 font-semibold text-lg">{option}</span>
                </div>
              </button>
            ))}
          </div>
          
          <div className="mt-8 pt-4 shrink-0">
            <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-gray-100 shadow-inner group/img">
              <img 
                src={`https://loremflickr.com/800/450/${question.imageKeyword.replace(/-/g, ',')},unesco,architecture?lock=${imageSeed}`} 
                alt={question.imageKeyword}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = "https://loremflickr.com/800/450/world,heritage,unesco";
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center">
                <a 
                  href={googleSearchUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="px-6 py-3 bg-white/20 backdrop-blur-md border border-white/30 text-white rounded-full font-bold text-sm hover:bg-white/30 transition-all flex items-center gap-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Search size={16} /> Google画像検索で本物を確認
                </a>
              </div>
              <div className="absolute bottom-3 left-3 text-white text-[10px] font-bold tracking-widest uppercase backdrop-blur-md bg-white/10 px-3 py-1.5 rounded-full border border-white/20">
                Heritage Visual
              </div>
            </div>
          </div>
        </div>

        {/* Back Side */}
        <div 
          className="absolute inset-0 backface-hidden bg-white rounded-[3rem] p-10 sm:p-14 shadow-2xl shadow-black/5 border border-black/5 flex flex-col overflow-y-auto"
          style={{ transform: 'rotateY(180deg)' }}
        >
          <div className="flex items-center justify-between mb-10 shrink-0">
            <div className="flex flex-col gap-2">
              <div className={`flex items-center gap-3 px-8 py-3 rounded-full shadow-lg ${
                selectedAnswer === question.correctAnswer 
                  ? 'bg-emerald-500 text-white shadow-emerald-200' 
                  : 'bg-rose-500 text-white shadow-rose-200'
              }`}>
                {selectedAnswer === question.correctAnswer ? (
                  <><CheckCircle2 size={26} /> <span className="text-xl font-black">正解です！</span></>
                ) : (
                  <><XCircle size={26} /> <span className="text-xl font-black">不正解...</span></>
                )}
              </div>
              {selectedAnswer !== question.correctAnswer && (
                <div className="flex items-center gap-2 px-4 py-1.5 bg-rose-50 text-rose-600 rounded-full text-[10px] font-bold uppercase tracking-widest border border-rose-100 animate-pulse">
                  <RotateCcw size={12} /> 復習リストに追加されました
                </div>
              )}
            </div>
            <div className="flex items-center gap-3">
              <a 
                href={googleSearchUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className="p-3 bg-gray-50 text-gray-400 hover:text-blue-600 rounded-full transition-colors"
                title="本物の画像を見る"
              >
                <Search size={20} />
              </a>
              <span className="text-gray-400 text-xs font-bold uppercase tracking-[0.2em] bg-gray-50 px-4 py-2 rounded-full">ID: {question.id}</span>
            </div>
          </div>

          <div className="mb-10">
            <div className={`p-8 rounded-[2.5rem] mb-8 ${
              selectedAnswer === question.correctAnswer ? 'bg-emerald-50/50 border border-emerald-100' : 'bg-rose-50/50 border border-rose-100'
            }`}>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em] mb-4">正しい答え</p>
              <p className="text-3xl sm:text-4xl font-black text-gray-900 leading-tight">
                {question.correctAnswer}
              </p>
            </div>

            <div className="p-8 bg-blue-50/30 border border-blue-100 rounded-[2.5rem] mb-8">
              <p className="text-xs font-bold text-blue-400 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                <Zap size={16} className="fill-blue-400" /> 記憶のポイント
              </p>
              <p className="text-xl font-bold text-gray-800 leading-relaxed">
                {question.explanation.split('。')[0]}。
              </p>
            </div>
            
            <div className="space-y-4">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em] flex items-center gap-2">
                <Info size={18} className="text-blue-500" /> 詳細解説
              </p>
              <div className="text-gray-700 leading-relaxed text-lg sm:text-xl font-medium">
                <HighlightedText text={question.explanation} />
              </div>
            </div>

            {/* Key Terms Extraction */}
            {(() => {
              const terms = question.explanation.match(/[「『]([^」』]+)[」』]/g);
              if (terms && terms.length > 0) {
                return (
                  <div className="mt-6 pt-6 border-t border-gray-100">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-3 flex items-center gap-2">
                      <Star size={14} className="text-amber-500 fill-amber-500" /> 重要キーワード
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {terms.map((term, i) => (
                        <span key={i} className="px-3 py-1.5 bg-amber-50 text-amber-700 text-xs font-bold rounded-xl border border-amber-100 shadow-sm">
                          {term.replace(/[「」『』]/g, '')}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              }
              return null;
            })()}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

// --- Main App ---

export default function App() {
  const [view, setView] = useState<ViewState>('landing');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [wrongAnswers, setWrongAnswers] = useState<number[]>([]);
  const [isFlipped, setIsFlipped] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [selectedRound, setSelectedRound] = useState<string>('すべて');
  const [selectedCategory, setSelectedCategory] = useState<string>('すべて');

  const rounds = Array.from({ length: 11 }, (_, i) => `第${i + 1}回`);

  const categories = useMemo(() => {
    const allCats = questions.map(q => q.category);
    return Array.from(new Set(allCats));
  }, []);

  const filteredQuestions = useMemo(() => {
    if (selectedRound === '復習が必要') return questions.filter(q => wrongAnswers.includes(q.id));
    
    let base = questions;
    if (selectedRound !== 'すべて') {
      const roundMatch = selectedRound.match(/第(\d+)回/);
      if (roundMatch) {
        const roundNum = parseInt(roundMatch[1]);
        base = base.filter(q => q.round === roundNum);
      }
    }

    if (selectedCategory !== 'すべて') {
      base = base.filter(q => q.category === selectedCategory);
    }
    
    return base;
  }, [selectedRound, selectedCategory, wrongAnswers]);

  const triggerConfetti = useCallback(() => {
    const duration = 3 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

    const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

    const interval: any = setInterval(function() {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
    }, 250);
  }, []);

  const handleAnswer = (isCorrect: boolean) => {
    if (isCorrect) {
      setScore(prev => prev + 1);
      setStreak(prev => {
        const next = prev + 1;
        if (next > maxStreak) setMaxStreak(next);
        if (next >= 5) triggerConfetti();
        return next;
      });
      
      // Small burst for every correct answer
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    } else {
      setStreak(0);
      const qId = filteredQuestions[currentIndex].id;
      if (!wrongAnswers.includes(qId)) {
        setWrongAnswers(prev => [...prev, qId]);
      }
    }
  };

  const nextQuestion = () => {
    if (currentIndex < filteredQuestions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setIsFlipped(false);
      setSelectedAnswer(null);
    } else {
      setView('result');
    }
  };

  const prevQuestion = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
      setIsFlipped(false);
      setSelectedAnswer(null);
    }
  };

  const startQuiz = (round: string) => {
    if (round === '復習が必要' && wrongAnswers.length === 0) return;
    setSelectedRound(round);
    setSelectedCategory('すべて');
    setCurrentIndex(0);
    setScore(0);
    setView('quiz');
    setIsFlipped(false);
    setSelectedAnswer(null);
  };

  const startQuizByCategory = (category: string) => {
    setSelectedCategory(category);
    setSelectedRound('すべて');
    setCurrentIndex(0);
    setScore(0);
    setView('quiz');
    setIsFlipped(false);
    setSelectedAnswer(null);
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-gray-900 font-sans selection:bg-blue-100 selection:text-blue-900 overflow-x-hidden">
      {/* Navigation / Header */}
      <header className="fixed top-0 left-0 right-0 h-16 bg-white/80 backdrop-blur-xl z-50 border-b border-black/5 flex items-center px-6 sm:px-12 justify-between">
        <div className="flex items-center gap-2 cursor-pointer group" onClick={() => setView('landing')}>
          <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center group-hover:scale-105 transition-transform">
            <GraduationCap size={18} className="text-white" />
          </div>
          <span className="font-bold text-lg tracking-tight">World Heritage Quiz</span>
        </div>
        {view === 'quiz' && (
          <button 
            onClick={() => setView('landing')}
            className="text-xs font-bold text-gray-400 hover:text-gray-900 transition-colors flex items-center gap-1 uppercase tracking-widest"
          >
            <ArrowLeft size={14} /> Exit
          </button>
        )}
      </header>

      <main className="pt-24 pb-20 px-6 sm:px-12 max-w-7xl mx-auto min-h-screen flex flex-col items-center justify-center">
        <AnimatePresence mode="wait">
          {view === 'landing' && (
            <motion.div 
              key="landing"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full max-w-4xl"
            >
              <div className="text-center mb-16">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-full text-xs font-bold mb-8 uppercase tracking-widest">
                  <Trophy size={14} /> World Heritage Exam Grade 2
                </div>
                <h1 className="text-5xl sm:text-8xl font-bold tracking-tighter text-gray-900 mb-8 leading-[0.9]">
                  美しき遺産を、<br /><span className="text-blue-600">記憶に刻む。</span>
                </h1>
                <p className="text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed font-medium">
                  厳選された60問のフリップカードで、世界遺産の知識を効率的にマスター。Appleのような洗練された学習体験を。
                </p>
              </div>

              <div className="mb-12">
                <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-gray-900">
                  <Layers size={20} className="text-blue-600" /> セッション別
                </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                {rounds.map((round) => (
                  <button
                    key={round}
                    onClick={() => startQuiz(round)}
                    className="group relative p-8 rounded-[2.5rem] text-left transition-all duration-300 border border-black/5 overflow-hidden bg-white hover:shadow-2xl hover:shadow-black/5 hover:-translate-y-1"
                  >
                    <div className="relative z-10">
                      <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4 bg-blue-50 text-blue-600 shadow-sm">
                        <Trophy size={24} />
                      </div>
                      <h3 className="text-2xl font-black mb-1 text-gray-900">{round}</h3>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                        60 Questions
                      </p>
                    </div>
                    <ChevronRight className="absolute bottom-8 right-8 transition-transform group-hover:translate-x-1 text-gray-200" size={24} />
                  </button>
                ))}
                
                <button
                  onClick={() => startQuiz('復習が必要')}
                  disabled={wrongAnswers.length === 0}
                  className={`group relative p-8 rounded-[2.5rem] text-left transition-all duration-300 border border-black/5 overflow-hidden ${
                    wrongAnswers.length > 0 
                      ? 'bg-rose-600 text-white shadow-xl shadow-rose-200' 
                      : 'bg-gray-100 opacity-50 cursor-not-allowed'
                  }`}
                >
                  <div className="relative z-10">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 ${
                      wrongAnswers.length > 0 ? 'bg-white/20' : 'bg-gray-200 text-gray-400'
                    }`}>
                      <RotateCcw size={24} />
                    </div>
                    <h3 className="text-2xl font-black mb-1">復習が必要</h3>
                    <p className={`text-xs font-bold uppercase tracking-widest ${wrongAnswers.length > 0 ? 'text-white/70' : 'text-gray-400'}`}>
                      {wrongAnswers.length}問のミスを克服
                    </p>
                  </div>
                  <ChevronRight className={`absolute bottom-8 right-8 transition-transform group-hover:translate-x-1 ${
                    wrongAnswers.length > 0 ? 'text-white/50' : 'text-gray-200'
                  }`} size={24} />
                </button>
              </div>
              </div>

              <div className="mb-12">
                <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-gray-900">
                  <Filter size={20} className="text-blue-600" /> カテゴリー別
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {categories.map((cat) => {
                    const config = getCategoryConfig(cat);
                    return (
                      <button
                        key={cat}
                        onClick={() => startQuizByCategory(cat)}
                        className={`group relative p-10 rounded-[3rem] text-left transition-all duration-300 border ${config.border} overflow-hidden bg-white hover:shadow-2xl hover:shadow-black/5 hover:-translate-y-1`}
                      >
                        <div className="relative z-10">
                          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 ${config.bg} ${config.text} shadow-sm`}>
                            {config.icon}
                          </div>
                          <h3 className="text-2xl font-black mb-2 leading-tight text-gray-900">{cat}</h3>
                          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                            カテゴリー学習
                          </p>
                        </div>
                        <ChevronRight className={`absolute bottom-10 right-10 transition-transform group-hover:translate-x-2 ${config.text} opacity-20`} size={28} />
                      </button>
                    );
                  })}
                </div>
              </div>

            </motion.div>
          )}

          {view === 'quiz' && (
            <motion.div 
              key="quiz"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              className="w-full max-w-4xl flex flex-col items-center"
            >
              <div className="w-full max-w-4xl mb-8 flex justify-between items-end">
                <div className="space-y-2">
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-[0.3em]">
                    {selectedCategory !== 'すべて' ? selectedCategory : selectedRound}
                  </h3>
                  <p className="text-5xl font-black tracking-tighter">
                    {currentIndex + 1}<span className="text-gray-300 font-medium mx-2">/</span>{filteredQuestions.length}
                  </p>
                </div>
                <div className="text-right space-y-2">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-[0.3em]">Streak</p>
                  <p className="text-5xl font-black text-orange-500 tracking-tighter flex items-center justify-end gap-2">
                    <Zap size={32} className={streak > 0 ? 'fill-orange-500' : ''} /> {streak}
                  </p>
                </div>
              </div>
              
              <div className="w-full max-w-4xl mb-12">
                <ProgressBar current={currentIndex + 1} total={filteredQuestions.length} />
              </div>

              <FlipCard 
                question={filteredQuestions[currentIndex]} 
                onAnswer={handleAnswer}
                isFlipped={isFlipped}
                setIsFlipped={setIsFlipped}
                selectedAnswer={selectedAnswer}
                setSelectedAnswer={setSelectedAnswer}
              />

              <div className="mt-20 mb-16 h-24 flex items-center justify-center gap-4 relative z-50">
                <button
                  onClick={prevQuestion}
                  disabled={currentIndex === 0}
                  className={`px-8 py-5 rounded-full font-bold text-lg transition-all flex items-center gap-2 border shadow-sm ${
                    currentIndex === 0 
                      ? 'bg-gray-100 text-gray-300 border-transparent cursor-not-allowed' 
                      : 'bg-white text-gray-600 border-black/5 hover:border-black/20 hover:bg-gray-50 active:scale-95'
                  }`}
                >
                  <ArrowLeft size={20} /> Back
                </button>

                <AnimatePresence mode="wait">
                  {isFlipped && (
                    <motion.button
                      key="next-btn"
                      initial={{ opacity: 0, scale: 0.9, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9, y: -10 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        nextQuestion();
                      }}
                      className="px-14 py-5 bg-black text-white rounded-full font-bold text-lg hover:bg-gray-800 active:scale-95 transition-all flex items-center gap-2 group shadow-2xl shadow-black/20 relative z-50"
                    >
                      {currentIndex === filteredQuestions.length - 1 ? 'Finish Learning' : 'Next Question'} 
                      <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}

          {view === 'result' && (
            <motion.div 
              key="result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center w-full max-w-xl bg-white p-12 sm:p-16 rounded-[4rem] shadow-2xl shadow-black/5 border border-black/5"
            >
              <div className="w-28 h-28 bg-blue-50 text-blue-600 rounded-[2.5rem] flex items-center justify-center mx-auto mb-10">
                <Trophy size={56} />
              </div>
              <h2 className="text-5xl font-bold tracking-tight mb-4">学習完了！</h2>
              <p className="text-gray-400 mb-12 text-lg font-medium">
                お疲れ様でした。今回のセッションの結果です。
              </p>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-12">
                <div className="p-8 bg-[#F5F5F7] rounded-[2.5rem] text-left">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Score</p>
                  <p className="text-4xl font-bold text-gray-900 tracking-tighter">{score}<span className="text-xl text-gray-300 font-medium ml-1">/ {filteredQuestions.length}</span></p>
                </div>
                <div className="p-8 bg-[#F5F5F7] rounded-[2.5rem] text-left">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Accuracy</p>
                  <p className="text-3xl font-bold text-blue-600 tracking-tighter">{Math.round((score / filteredQuestions.length) * 100)}%</p>
                </div>
                <div className="p-8 bg-[#F5F5F7] rounded-[2.5rem] text-left">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Max Streak</p>
                  <p className="text-3xl font-bold text-orange-500 tracking-tighter flex items-center gap-2">
                    <Zap size={24} className="fill-orange-500" /> {maxStreak}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <button 
                  onClick={() => startQuiz(selectedRound)}
                  className="w-full py-6 bg-black text-white rounded-3xl font-bold text-lg hover:bg-gray-800 transition-all flex items-center justify-center gap-2 shadow-xl shadow-black/10"
                >
                  <RotateCcw size={20} /> もう一度挑戦する
                </button>
                {wrongAnswers.length > 0 && selectedRound !== '復習が必要' && (
                  <button 
                    onClick={() => startQuiz('復習が必要')}
                    className="w-full py-6 bg-blue-600 text-white rounded-3xl font-bold text-lg hover:bg-blue-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-200"
                  >
                    <RotateCcw size={20} /> ミスした問題を復習 ({wrongAnswers.length})
                  </button>
                )}
                <button 
                  onClick={() => setView('landing')}
                  className="w-full py-6 bg-white text-gray-400 rounded-3xl font-bold text-lg hover:text-gray-900 transition-all border border-black/5"
                >
                  ホームに戻る
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="py-16 px-6 text-center">
        <p className="text-gray-300 text-[10px] font-bold uppercase tracking-[0.3em]">© 2026 World Heritage Quiz. Precision Learning.</p>
      </footer>

      {/* Global Styles for Perspective */}
      <style>{`
        .perspective-2000 {
          perspective: 2000px;
        }
        .preserve-3d {
          transform-style: preserve-3d;
        }
        .backface-hidden {
          backface-visibility: hidden;
        }
      `}</style>
    </div>
  );
}
