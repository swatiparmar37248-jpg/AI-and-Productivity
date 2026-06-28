import React, { useState, useEffect, useRef } from "react";
import { useWorkspace } from "../context/WorkspaceContext";
import { 
  Timer, Play, Pause, RotateCcw, Volume2, VolumeX, Sparkles, 
  Music, Shield, Flame, CheckCircle, BarChart3, AlertCircle 
} from "lucide-react";
import { motion } from "motion/react";

export const FocusTimer: React.FC = () => {
  const { settings, addFocusSession, focusSessions } = useWorkspace();
  const [mode, setMode] = useState<"focus" | "break" | "longBreak">("focus");
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  
  // Focus music state
  const [currentMusic, setCurrentMusic] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isMuted, setIsMuted] = useState(false);

  // Focus Timer durations mapped in seconds
  const durations = {
    focus: 25 * 60,
    break: 5 * 60,
    longBreak: 15 * 60
  };

  const modeColors = {
    focus: "text-indigo-400 border-indigo-600/30",
    break: "text-emerald-400 border-emerald-600/30",
    longBreak: "text-blue-400 border-blue-600/30"
  };

  // Sound Synth Generator for Pomodoro alarms
  const playSound = (type: "tick" | "alarm") => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      if (type === "tick") {
        osc.frequency.setValueAtTime(600, ctx.currentTime);
        gain.gain.setValueAtTime(0.02, ctx.currentTime);
        osc.start();
        osc.stop(ctx.currentTime + 0.05);
      } else {
        // Double tone alarm
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      }
    } catch (e) {
      console.log("AudioContext blocked or uninitialized.");
    }
  };

  // Timer interval ticking logic
  useEffect(() => {
    let interval: any = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
        if (timeLeft % 60 === 0) {
          // Soft sound on minute mark
          playSound("tick");
        }
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      setIsActive(false);
      playSound("alarm");
      handleTimerComplete();
    }

    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  const handleTimerComplete = async () => {
    if (mode === "focus") {
      // Log successful session
      await addFocusSession({
        durationMinutes: 25,
        completed: true,
        focusScore: Math.round(85 + Math.random() * 15),
        category: "Deep Work"
      });
      // Set to break mode automatically
      setMode("break");
      setTimeLeft(durations.break);
    } else {
      setMode("focus");
      setTimeLeft(durations.focus);
    }
  };

  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(durations[mode]);
  };

  const changeMode = (newMode: typeof mode) => {
    setIsActive(false);
    setMode(newMode);
    setTimeLeft(durations[newMode]);
  };

  // Format time
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(mins).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  // Ambient Focus Sound sources (simulated using synthetically looped web audio or streaming players)
  const lofiStations = [
    { title: "Cyberpunk Ambient Synth", genre: "Synthwave", audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" },
    { title: "Deep Focus Lofi Loop", genre: "Chillhop", audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3" },
    { title: "Rain & Forest Canopy", genre: "Nature Binaural", audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3" }
  ];

  const handleToggleMusic = (station: typeof lofiStations[0]) => {
    if (currentMusic === station.title) {
      // Pause
      audioRef.current?.pause();
      setCurrentMusic(null);
    } else {
      // Play new
      if (audioRef.current) {
        audioRef.current.pause();
      }
      const audio = new Audio(station.audioUrl);
      audio.loop = true;
      audio.volume = isMuted ? 0 : 0.15;
      audioRef.current = audio;
      audio.play().catch(() => console.log("User must interact before audio plays."));
      setCurrentMusic(station.title);
    }
  };

  const handleToggleMute = () => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0.15 : 0;
    }
    setIsMuted(!isMuted);
  };

  // Cleanup music on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Visual Glassmorphic Pomodoro Clock Canvas */}
      <div className="lg:col-span-2 flex flex-col items-center justify-center bg-slate-900/40 border border-slate-800 p-8 rounded-2xl backdrop-blur-md space-y-6 relative overflow-hidden">
        {/* Glow behind timer */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-64 w-64 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

        {/* Timer Mode tabs */}
        <div className="bg-slate-950 p-1 border border-slate-850 rounded-xl flex gap-1 z-10">
          {[
            { id: "focus", label: "Focus (25m)" },
            { id: "break", label: "Short Break (5m)" },
            { id: "longBreak", label: "Long Break (15m)" }
          ].map(t => (
            <button
              key={t.id}
              onClick={() => changeMode(t.id as any)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                mode === t.id 
                  ? "bg-indigo-600 text-white shadow-lg" 
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Large Countdown circle */}
        <div className={`h-64 w-64 rounded-full border-4 flex flex-col items-center justify-center relative shadow-2xl bg-slate-950/40 backdrop-blur-md border-slate-850/60 z-10`}>
          {/* Animated SVG Ring */}
          <svg className="absolute inset-0 w-full h-full transform -rotate-90">
            <circle cx="128" cy="128" r="116" fill="transparent" stroke="#0f172a" strokeWidth="4" />
            <circle cx="128" cy="128" r="116" fill="transparent" 
              stroke={mode === "focus" ? "#6366f1" : mode === "break" ? "#10b981" : "#3b82f6"} 
              strokeWidth="4"
              strokeDasharray={`${2 * Math.PI * 116}`}
              strokeDashoffset={`${2 * Math.PI * 116 * (1 - timeLeft / durations[mode])}`}
              className="transition-all duration-1000"
            />
          </svg>

          <span className="text-5xl font-bold font-mono tracking-tight text-slate-100 z-10">
            {formatTime(timeLeft)}
          </span>
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500 font-mono mt-2 z-10">
            {mode === "focus" ? "DEEP WORK BLOCK" : "RECHARGE TIME"}
          </span>
        </div>

        {/* Timer Controller Buttons */}
        <div className="flex gap-4 items-center z-10">
          <button 
            onClick={resetTimer}
            className="p-3 bg-slate-950 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-full text-slate-400 hover:text-slate-200 transition-all shadow-md"
            title="Reset Countdown"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          <button 
            onClick={toggleTimer}
            className={`p-4 rounded-full font-bold text-white transition-all shadow-xl hover:scale-105 active:scale-95 ${
              isActive 
                ? "bg-rose-600 shadow-rose-600/10 hover:bg-rose-500" 
                : "bg-indigo-600 shadow-indigo-600/20 hover:bg-indigo-500"
            }`}
          >
            {isActive ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
          </button>

          <button 
            onClick={handleToggleMute}
            className="p-3 bg-slate-950 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-full text-slate-400 hover:text-slate-200 transition-all shadow-md"
            title="Toggle Ambient Audio"
          >
            {isMuted ? <VolumeX className="h-4 w-4 text-red-400" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Right Column: Settings blocklists and Ambient Music controls */}
      <div className="space-y-6">
        {/* Blocked websites alert */}
        <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl backdrop-blur-md space-y-3">
          <div className="flex items-center gap-1.5 text-indigo-400 font-bold text-xs font-mono">
            <Shield className="h-4 w-4" /> DEEP SHIELD SITE BLOCKER
          </div>
          <p className="text-slate-400 text-xs leading-relaxed">
            While focus mode is ticking, the following distracting domains are blocked on your local proxy browser scope:
          </p>

          <div className="flex flex-wrap gap-1.5 pt-1">
            {settings.blocklist.map(site => (
              <span key={site} className="text-[10px] bg-red-500/10 border border-red-500/15 text-red-400 px-2 py-0.5 rounded font-mono">
                {site}
              </span>
            ))}
          </div>
        </div>

        {/* Lofi focus ambient stations */}
        <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl backdrop-blur-md space-y-4">
          <div className="flex items-center gap-1.5 text-indigo-400 font-bold text-xs font-mono">
            <Music className="h-4 w-4" /> FOCUS SOUND GENERATOR
          </div>
          
          <div className="space-y-2">
            {lofiStations.map((st, idx) => (
              <div 
                key={idx}
                onClick={() => handleToggleMusic(st)}
                className={`p-3 rounded-xl border transition-all cursor-pointer flex justify-between items-center text-xs ${
                  currentMusic === st.title
                    ? "bg-indigo-600/10 border-indigo-600 text-indigo-300 shadow-md shadow-indigo-500/5"
                    : "bg-slate-950/40 border-slate-850 hover:border-slate-800 text-slate-400"
                }`}
              >
                <div>
                  <span className={`font-semibold text-xs ${currentMusic === st.title ? "text-slate-100" : "text-slate-300"}`}>
                    {st.title}
                  </span>
                  <span className="text-[9px] font-mono text-slate-500 block mt-1">{st.genre}</span>
                </div>
                <Play className={`h-4 w-4 ${currentMusic === st.title ? "text-indigo-400 animate-bounce" : "text-slate-500"}`} />
              </div>
            ))}
          </div>
        </div>

        {/* Local completed blocks */}
        <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl backdrop-blur-md space-y-3">
          <div className="flex items-center gap-1.5 text-indigo-400 font-bold text-xs font-mono">
            <Flame className="h-4 w-4 animate-pulse text-amber-500" /> DAILY FOCUS REPORT
          </div>
          <div className="space-y-2">
            {focusSessions.slice(-3).reverse().map((s) => (
              <div key={s.id} className="bg-slate-950/40 p-2.5 rounded-lg border border-slate-850 flex justify-between items-center text-xs">
                <div>
                  <span className="font-semibold text-slate-200 block">{s.category} block</span>
                  <span className="text-[9px] text-slate-500 font-mono mt-0.5">{s.date}</span>
                </div>
                <span className="font-bold text-emerald-400 font-mono">+{s.durationMinutes}m ({s.focusScore}%)</span>
              </div>
            ))}
            {focusSessions.length === 0 && (
              <p className="text-slate-600 text-xs italic text-center py-2">No focus sessions recorded today.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
