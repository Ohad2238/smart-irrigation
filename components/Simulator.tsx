import React, { useState, useEffect, useRef } from 'react';
import { ArduinoConfig } from '../types';
import { Droplets, Power, Activity, Settings2, PlayCircle, Loader2 } from 'lucide-react';

interface Props {
  config: ArduinoConfig;
}

const Simulator: React.FC<Props> = ({ config }) => {
  // Simulation State
  const [soilValue, setSoilValue] = useState(600); // 0-1023 (High = Dry)
  const [potValue, setPotValue] = useState(512);   // 0-1023
  const [isPumping, setIsPumping] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);

  // Calculated Threshold (matching the C++ map logic: 0-1023 -> 200-800)
  const threshold = Math.round(200 + (potValue / 1023) * (800 - 200));
  
  // Timer Ref to handle cleanup
  const pumpTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const addLog = (msg: string) => {
    setLogs(prev => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev].slice(0, 5));
  };

  // Logic Loop (Simulates Arduino loop())
  useEffect(() => {
    // If pumping, ignore triggers (pump runs its course)
    if (isPumping) return;

    // Trigger Logic: Soil is Drier (Higher value) than Threshold
    if (soilValue > threshold) {
      startPumpCycle();
    }
  }, [soilValue, threshold, isPumping]);

  const startPumpCycle = () => {
    if (isPumping) return;

    setIsPumping(true);
    addLog("זיהוי יובש! הפעלת משאבה.");
    
    // Auto-decrease soil dryness simulation (optional "physics" effect)
    // In reality, water takes time to reach sensor, but here we just show the state.
    
    pumpTimerRef.current = setTimeout(() => {
      setIsPumping(false);
      addLog("סיום מחזור שאיבה.");
      
      // Simulate water reaching the sensor (Make it wet/low value)
      setSoilValue(prev => Math.max(prev - 300, 200)); 
      
    }, config.pumpTime);
  };

  const manualOverride = () => {
    addLog("לחיצה ידנית על כפתור.");
    startPumpCycle();
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (pumpTimerRef.current) clearTimeout(pumpTimerRef.current);
    };
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full">
      {/* Control Panel (Environment) */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex flex-col gap-8">
        <div>
          <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            <Settings2 className="text-emerald-600" />
            משתני סביבה
          </h3>
          
          {/* Soil Slider */}
          <div className="mb-8">
            <div className="flex justify-between mb-2">
              <label className="font-medium text-gray-700 flex items-center gap-2">
                <Droplets size={18} className="text-blue-500" />
                לחות קרקע (חיישן)
              </label>
              <span className="font-mono bg-gray-100 px-2 rounded text-blue-800">{soilValue}</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="1023" 
              value={soilValue}
              onChange={(e) => setSoilValue(parseInt(e.target.value))}
              className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              dir="ltr"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>רטוב (0)</span>
              <span>יבש (1023)</span>
            </div>
          </div>

          {/* Pot Slider */}
          <div className="mb-8">
            <div className="flex justify-between mb-2">
              <label className="font-medium text-gray-700 flex items-center gap-2">
                <Activity size={18} className="text-orange-500" />
                פוטנציומטר (רגישות)
              </label>
              <span className="font-mono bg-gray-100 px-2 rounded text-orange-800">{potValue}</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="1023" 
              value={potValue}
              onChange={(e) => setPotValue(parseInt(e.target.value))}
              className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-orange-500"
              dir="ltr"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>סף נמוך</span>
              <span>סף גבוה</span>
            </div>
            <div className="mt-2 text-sm text-gray-500 text-center">
              סף מחושב להפעלה: <strong>{threshold}</strong>
            </div>
          </div>

          {/* Manual Button */}
          <div className="flex justify-center mt-4">
             <button
               onClick={manualOverride}
               disabled={isPumping}
               className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold shadow-md transition-all
                 ${isPumping 
                   ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                   : 'bg-emerald-600 text-white hover:bg-emerald-700 active:scale-95'}`}
             >
               <PlayCircle size={20} />
               הפעלה ידנית (כפתור)
             </button>
          </div>
        </div>
      </div>

      {/* Visualization Panel (Arduino State) */}
      <div className="bg-[#1e1e1e] p-6 rounded-xl shadow-lg border border-gray-700 text-gray-200 relative overflow-hidden">
        <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2 border-b border-gray-700 pb-2">
          <Power className="text-yellow-400" />
          מצב המערכת (Arduino Nano)
        </h3>

        <div className="grid grid-cols-2 gap-8 relative z-10">
           {/* LED Green */}
           <div className="flex flex-col items-center gap-2">
             <div className={`w-12 h-12 rounded-full transition-all duration-300 shadow-[0_0_20px_rgba(0,0,0,0.5)] border-4 border-gray-700
               ${!isPumping ? 'bg-green-500 shadow-[0_0_30px_#22c55e]' : 'bg-green-900 opacity-30'}`}></div>
             <span className="text-xs font-mono uppercase text-gray-400">Led Green (Idle)</span>
           </div>

           {/* LED Red */}
           <div className="flex flex-col items-center gap-2">
             <div className={`w-12 h-12 rounded-full transition-all duration-300 shadow-[0_0_20px_rgba(0,0,0,0.5)] border-4 border-gray-700
               ${isPumping ? 'bg-red-500 shadow-[0_0_30px_#ef4444]' : 'bg-red-900 opacity-30'}`}></div>
             <span className="text-xs font-mono uppercase text-gray-400">Led Red (Active)</span>
           </div>

           {/* Pump Status */}
           <div className="col-span-2 flex flex-col items-center justify-center mt-4 p-4 bg-gray-800/50 rounded-xl border border-gray-700">
             <div className={`text-4xl font-bold mb-2 transition-colors ${isPumping ? 'text-blue-400' : 'text-gray-600'}`}>
                {isPumping ? 'PUMP ON' : 'PUMP OFF'}
             </div>
             {isPumping && (
               <div className="flex items-center gap-2 text-blue-300 text-sm animate-pulse">
                 <Loader2 className="animate-spin" />
                 <span>משקה... ({config.pumpTime}ms)</span>
               </div>
             )}
           </div>
        </div>

        {/* Live Logs */}
        <div className="mt-8 bg-black/40 rounded-lg p-3 h-32 overflow-hidden text-xs font-mono border border-gray-700/50">
          <div className="text-gray-500 mb-1">System Serial Monitor:</div>
          {logs.map((log, idx) => (
            <div key={idx} className="text-green-400/80 truncate">
              {log}
            </div>
          ))}
          {logs.length === 0 && <span className="text-gray-700 italic">ממתין לאירועים...</span>}
        </div>

        {/* Connection Graphic lines */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] h-[90%] border border-dashed border-gray-700/30 rounded-3xl -z-0 pointer-events-none"></div>
      </div>
    </div>
  );
};

export default Simulator;