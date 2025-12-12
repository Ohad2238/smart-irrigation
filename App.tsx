import React, { useState } from 'react';
import { LayoutDashboard, CheckSquare, Code, MessageSquare, Sprout, PlayCircle } from 'lucide-react';
import InventoryList from './components/InventoryList';
import CodeGenerator from './components/CodeGenerator';
import AiHelper from './components/AiHelper';
import Simulator from './components/Simulator';
import { ComponentItem, ArduinoConfig } from './types';

// Initial data based on user prompt
const INITIAL_INVENTORY: ComponentItem[] = [
  { id: '1', name: 'Arduino Nano', category: 'electronics', checked: true, description: 'Microcontroller' },
  { id: '2', name: 'חיישן לחות קרקע', category: 'electronics', checked: true, description: 'Resistive or Capacitive' },
  { id: '3', name: 'מודול ממסר 1 ערוץ 5V', category: 'electronics', checked: true, description: 'Controls the pump' },
  { id: '4', name: 'פוטנציומטר 10kΩ', category: 'electronics', checked: true, description: 'Sets sensitivity' },
  { id: '5', name: 'כפתור לחיצה (Tact Switch)', category: 'electronics', checked: true, description: 'Manual override' },
  { id: '6', name: '2 נורות LED + נגדים', category: 'electronics', checked: true, description: 'Status indicators' },
  { id: '7', name: 'ספק כוח 12V DC', category: 'power', checked: true, description: 'Main power source' },
  { id: '8', name: 'ממיר Step-down LM2596', category: 'power', checked: true, description: '12V to 5V for Arduino' },
  { id: '9', name: 'משאבת מים 12V', category: 'mechanical', checked: true, description: 'Submersible or diaphragm' },
  { id: '10', name: 'צינור דק', category: 'mechanical', checked: false, description: 'Water transport' },
  { id: '11', name: 'קופסת פלסטיק', category: 'mechanical', checked: false, description: 'Housing' },
  { id: '12', name: 'חוטים ולוח הלחמה', category: 'mechanical', checked: false, description: 'Connections' },
];

enum Tab {
  INVENTORY = 'inventory',
  CODE = 'code',
  ASSISTANT = 'assistant',
  SIMULATOR = 'simulator'
}

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.CODE);
  const [inventory, setInventory] = useState<ComponentItem[]>(INITIAL_INVENTORY);
  
  // Shared Configuration for Code Generator and Simulator
  const [config, setConfig] = useState<ArduinoConfig>({
    sensorPin: 'A0',
    potPin: 'A1',
    relayPin: '2',
    buttonPin: '3',
    ledGreenPin: '4',
    ledRedPin: '5',
    threshold: 500,
    dryThreshold: 40,
    pumpTime: 5000,
  });

  const toggleItem = (id: string) => {
    setInventory(prev => prev.map(item => 
      item.id === id ? { ...item, checked: !item.checked } : item
    ));
  };

  return (
    <div className="min-h-screen bg-emerald-50 text-gray-800 font-rubik flex flex-col">
      {/* Navbar */}
      <header className="bg-white shadow-sm border-b border-emerald-100 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-600 p-2 rounded-lg text-white">
              <Sprout size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800 leading-none">GreenGuard</h1>
              <span className="text-xs text-emerald-600 font-medium tracking-wide">מערכת השקיה חכמה</span>
            </div>
          </div>
          
          <nav className="hidden md:flex gap-1">
             <button 
              onClick={() => setActiveTab(Tab.INVENTORY)}
              className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all ${activeTab === Tab.INVENTORY ? 'bg-emerald-100 text-emerald-800' : 'text-gray-500 hover:bg-gray-50'}`}
            >
              <CheckSquare size={18} />
              רשימת ציוד
            </button>
            <button 
              onClick={() => setActiveTab(Tab.CODE)}
              className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all ${activeTab === Tab.CODE ? 'bg-emerald-100 text-emerald-800' : 'text-gray-500 hover:bg-gray-50'}`}
            >
              <Code size={18} />
              מחולל קוד
            </button>
            <button 
              onClick={() => setActiveTab(Tab.SIMULATOR)}
              className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all ${activeTab === Tab.SIMULATOR ? 'bg-emerald-100 text-emerald-800' : 'text-gray-500 hover:bg-gray-50'}`}
            >
              <PlayCircle size={18} />
              סימולטור
            </button>
            <button 
              onClick={() => setActiveTab(Tab.ASSISTANT)}
              className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all ${activeTab === Tab.ASSISTANT ? 'bg-emerald-100 text-emerald-800' : 'text-gray-500 hover:bg-gray-50'}`}
            >
              <MessageSquare size={18} />
              עוזר AI
            </button>
          </nav>
        </div>
      </header>

      {/* Mobile Tab Bar */}
      <div className="md:hidden bg-white border-t border-gray-200 fixed bottom-0 w-full z-50 flex justify-around p-2 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]">
        <button 
          onClick={() => setActiveTab(Tab.INVENTORY)}
          className={`flex flex-col items-center p-2 rounded-lg ${activeTab === Tab.INVENTORY ? 'text-emerald-600' : 'text-gray-400'}`}
        >
          <CheckSquare size={20} />
          <span className="text-[10px] mt-1">ציוד</span>
        </button>
        <button 
          onClick={() => setActiveTab(Tab.CODE)}
          className={`flex flex-col items-center p-2 rounded-lg ${activeTab === Tab.CODE ? 'text-emerald-600' : 'text-gray-400'}`}
        >
          <Code size={20} />
          <span className="text-[10px] mt-1">קוד</span>
        </button>
        <button 
          onClick={() => setActiveTab(Tab.SIMULATOR)}
          className={`flex flex-col items-center p-2 rounded-lg ${activeTab === Tab.SIMULATOR ? 'text-emerald-600' : 'text-gray-400'}`}
        >
          <PlayCircle size={20} />
          <span className="text-[10px] mt-1">סימולטור</span>
        </button>
        <button 
          onClick={() => setActiveTab(Tab.ASSISTANT)}
          className={`flex flex-col items-center p-2 rounded-lg ${activeTab === Tab.ASSISTANT ? 'text-emerald-600' : 'text-gray-400'}`}
        >
          <MessageSquare size={20} />
          <span className="text-[10px] mt-1">עוזר</span>
        </button>
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-6 mb-16 md:mb-0">
        
        {activeTab === Tab.INVENTORY && (
          <div className="animate-fade-in">
             <InventoryList items={inventory} toggleItem={toggleItem} />
             <div className="mt-8 bg-blue-50 p-4 rounded-xl border border-blue-100 text-sm text-blue-800">
               <strong>טיפ:</strong> וודא שה-Arduino Nano מולחם היטב אם קנית אותו ללא רגליים מולחמות.
             </div>
          </div>
        )}

        {activeTab === Tab.CODE && (
          <div className="h-[calc(100vh-140px)] animate-fade-in">
             <div className="mb-4">
               <h2 className="text-2xl font-bold text-gray-800">מחולל קוד Arduino</h2>
               <p className="text-gray-500">הגדר את הפינים בהתאם לחיווט שלך והעתק את הקוד ל-Arduino IDE.</p>
             </div>
             <CodeGenerator config={config} setConfig={setConfig} />
          </div>
        )}

        {activeTab === Tab.SIMULATOR && (
          <div className="h-[calc(100vh-140px)] animate-fade-in">
             <div className="mb-4">
               <h2 className="text-2xl font-bold text-gray-800">סימולטור לוגי</h2>
               <p className="text-gray-500">בדוק איך המערכת מגיבה לשינויים בלחות הקרקע לפני שאתה מעלה את הקוד.</p>
             </div>
             <Simulator config={config} />
          </div>
        )}

        {activeTab === Tab.ASSISTANT && (
          <div className="h-[calc(100vh-140px)] animate-fade-in">
            <div className="mb-4">
              <h2 className="text-2xl font-bold text-gray-800">מרכז עזרה טכני</h2>
              <p className="text-gray-500">שאלות על חיבור ה-LM2596? הממסר לא עובד? שאל את ה-AI.</p>
            </div>
            <AiHelper inventory={inventory} />
          </div>
        )}

      </main>
    </div>
  );
};

export default App;