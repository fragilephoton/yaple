/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Timer as TimerIcon, 
  RefreshCw, 
  ChevronRight, 
  Mic2, 
  Lightbulb, 
  MessageSquare, 
  Laugh, 
  Scale,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  Copy,
  Check
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { generateTopics } from './services/gemini';
import { Category, Topic } from './types';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const CATEGORIES: { id: Category; icon: React.ReactNode; label: string }[] = [
  { id: 'Impromptu', icon: <Sparkles className="w-4 h-4" />, label: 'Impromptu' },
  { id: 'Persuasive', icon: <Scale className="w-4 h-4" />, label: 'Persuasive' },
  { id: 'Informative', icon: <Lightbulb className="w-4 h-4" />, label: 'Informative' },
  { id: 'Humorous', icon: <Laugh className="w-4 h-4" />, label: 'Humorous' },
  { id: 'Debatable', icon: <MessageSquare className="w-4 h-4" />, label: 'Debatable' },
];

const Timer = ({ onComplete }: { onComplete?: () => void }) => {
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    let interval: number | undefined;
    if (isActive) {
      interval = window.setInterval(() => {
        setSeconds((s) => s + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isActive]);

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex items-center gap-4 bg-white/50 backdrop-blur-sm border border-black/5 px-4 py-2 rounded-full shadow-sm">
      <div className="font-mono text-lg font-medium tracking-tighter w-16 text-center">
        {formatTime(seconds)}
      </div>
      <div className="flex gap-2">
        <button 
          onClick={() => setIsActive(!isActive)}
          className="p-1.5 hover:bg-black/5 rounded-full transition-colors"
        >
          {isActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
        </button>
        <button 
          onClick={() => { setSeconds(0); setIsActive(false); }}
          className="p-1.5 hover:bg-black/5 rounded-full transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default function App() {
  const [selectedCategory, setSelectedCategory] = useState<Category>('Impromptu');
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTopic, setActiveTopic] = useState<Topic | null>(null);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!activeTopic) return;
    const text = `${activeTopic.title}\n\n${activeTopic.description}\n\nPoints to consider:\n${activeTopic.pointsToConsider?.map(p => `- ${p}`).join('\n')}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleGenerate = useCallback(async () => {
    setLoading(true);
    try {
      const newTopics = await generateTopics(selectedCategory);
      setTopics(newTopics);
      if (newTopics.length > 0) setActiveTopic(newTopics[0]);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [selectedCategory]);

  return (
    <div className="min-h-screen flex flex-col relative">
      {/* Dynamic Background Elements */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-brand-accent/10 blur-[100px] animate-pulse" style={{ animationDuration: '8s' }} />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-amber-500/10 blur-[100px] animate-pulse" style={{ animationDuration: '12s' }} />
        <div className="absolute top-[40%] left-[60%] w-[30%] h-[30%] rounded-full bg-rose-500/10 blur-[100px] animate-pulse" style={{ animationDuration: '10s' }} />
      </div>

      {/* Navigation / Header */}
      <header className="relative z-10 border-b border-black/5 py-6 px-8 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-brand-accent rounded-xl flex items-center justify-center text-white shadow-lg shadow-brand-accent/20">
            <Mic2 className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-bold tracking-tight leading-none">yaple</h1>
            <span className="text-[10px] uppercase tracking-widest font-bold text-black/40 mt-1">a yap that counts</span>
          </div>
        </div>
        <Timer />
      </header>

      <main className="relative z-10 flex-1 max-w-6xl mx-auto w-full px-8 py-12 grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-12">
        {/* Left Column: Generation & Active Topic */}
        <section className="space-y-12">
          <div className="space-y-6">
            <div className="space-y-2">
              <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-black/40">Step 01</span>
              <h2 className="text-4xl font-serif italic">Choose your direction</h2>
              <p className="text-black/60 max-w-md">Select a category to focus your speech generation. Each category offers unique challenges for public speakers.</p>
            </div>

            <div className="flex flex-wrap gap-3">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all border",
                    selectedCategory === cat.id 
                      ? "bg-brand-ink text-white border-brand-ink shadow-lg shadow-black/10" 
                      : "bg-white text-black/60 border-black/5 hover:border-black/20"
                  )}
                >
                  {cat.icon}
                  {cat.label}
                </button>
              ))}
            </div>

            <button
              onClick={handleGenerate}
              disabled={loading}
              className="group flex items-center gap-3 bg-brand-accent text-white px-8 py-4 rounded-2xl font-medium shadow-xl shadow-brand-accent/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:hover:scale-100"
            >
              {loading ? (
                <RefreshCw className="w-5 h-5 animate-spin" />
              ) : (
                <Sparkles className="w-5 h-5" />
              )}
              {loading ? 'Crafting topics...' : 'Generate New Topics'}
            </button>
          </div>

          <AnimatePresence mode="wait">
            {activeTopic ? (
              <motion.div
                key={activeTopic.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="glass-card p-10 space-y-8 relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 p-6 flex items-center gap-3">
                  <button
                    onClick={handleCopy}
                    className="p-2 hover:bg-black/5 rounded-full transition-colors text-black/40 hover:text-brand-accent"
                    title="Copy to clipboard"
                  >
                    {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                  </button>
                  <span className={cn(
                    "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                    activeTopic.difficulty === 'Easy' ? "bg-emerald-100 text-emerald-700" :
                    activeTopic.difficulty === 'Medium' ? "bg-amber-100 text-amber-700" :
                    "bg-rose-100 text-rose-700"
                  )}>
                    {activeTopic.difficulty}
                  </span>
                </div>

                <div className="space-y-4">
                  <span className="text-brand-accent font-serif italic text-lg">{activeTopic.category}</span>
                  <h3 className="text-5xl font-serif leading-tight">{activeTopic.title}</h3>
                  <p className="text-xl text-black/70 font-light leading-relaxed">
                    {activeTopic.description}
                  </p>
                </div>

                <div className="pt-8 border-t border-black/5 space-y-4">
                  <h4 className="text-xs uppercase tracking-widest font-bold text-black/40">Points to Consider</h4>
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {activeTopic.pointsToConsider?.map((point, i) => (
                      <li key={i} className="flex items-start gap-3 group">
                        <div className="mt-1 w-5 h-5 rounded-full bg-brand-accent/10 flex items-center justify-center flex-shrink-0 group-hover:bg-brand-accent/20 transition-colors">
                          <CheckCircle2 className="w-3 h-3 text-brand-accent" />
                        </div>
                        <span className="text-sm text-black/80 leading-snug">{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            ) : !loading && (
              <div className="h-[400px] border-2 border-dashed border-black/5 rounded-3xl flex flex-col items-center justify-center text-black/30 space-y-4">
                <div className="w-16 h-16 rounded-full bg-black/5 flex items-center justify-center">
                  <Mic2 className="w-8 h-8" />
                </div>
                <p className="font-serif italic text-lg">Your next great speech starts here.</p>
              </div>
            )}
          </AnimatePresence>
        </section>

        {/* Right Column: History / Suggestions */}
        <aside className="space-y-8">
          <div className="space-y-4">
            <h4 className="text-xs uppercase tracking-widest font-bold text-black/40">Recent Generations</h4>
            <div className="space-y-3">
              {topics.map((topic, i) => (
                <button
                  key={i}
                  onClick={() => setActiveTopic(topic)}
                  className={cn(
                    "w-full text-left p-4 rounded-xl border transition-all flex items-center justify-between group",
                    activeTopic?.title === topic.title
                      ? "bg-white border-brand-accent/20 shadow-sm"
                      : "bg-transparent border-transparent hover:bg-white/50"
                  )}
                >
                  <div className="space-y-1">
                    <p className="text-xs font-serif italic text-brand-accent">{topic.category}</p>
                    <p className="font-medium text-sm line-clamp-1">{topic.title}</p>
                  </div>
                  <ChevronRight className={cn(
                    "w-4 h-4 transition-transform",
                    activeTopic?.title === topic.title ? "translate-x-0 text-brand-accent" : "-translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                  )} />
                </button>
              ))}
              {topics.length === 0 && (
                <p className="text-xs text-black/30 italic px-4">No topics generated yet.</p>
              )}
            </div>
          </div>

          <div className="bg-brand-ink text-white p-8 rounded-3xl space-y-6">
            <h4 className="font-serif text-xl italic">Speaker's Tip</h4>
            <p className="text-sm text-white/70 leading-relaxed">
              "The best impromptu speeches aren't actually impromptu. They are built on a foundation of stories you've already lived and structures you've already practiced."
            </p>
            <div className="pt-4 border-t border-white/10 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                <Lightbulb className="w-5 h-5 text-brand-accent" />
              </div>
              <span className="text-xs font-medium uppercase tracking-wider">Practice Daily</span>
            </div>
          </div>
        </aside>
      </main>

    </div>
  );
}
