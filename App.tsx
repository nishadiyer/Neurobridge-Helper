import React, { useState, useCallback } from 'react';
import ChildView from './components/ChildView';
import CaregiverView from './components/CaregiverView';
import { EmotionLog } from './types';
import { User, BarChart3 } from 'lucide-react';

const App: React.FC = () => {
  type View = 'child' | 'caregiver';
  const [view, setView] = useState<View>('child');
  const [emotionHistory, setEmotionHistory] = useState<EmotionLog[]>([]);

  const addEmotionLog = useCallback((log: EmotionLog) => {
    setEmotionHistory(prev => [...prev, log].slice(-100)); // Keep last 100 logs
  }, []);

  const renderView = () => {
    switch (view) {
      case 'child':
        return <ChildView addEmotionLog={addEmotionLog} />;
      case 'caregiver':
        return <CaregiverView emotionHistory={emotionHistory} />;
      default:
        return <ChildView addEmotionLog={addEmotionLog} />;
    }
  };

  return (
    <div className="min-h-screen font-sans">
      <header className="sticky top-0 z-50 p-4">
        <div className="container mx-auto">
          <div className="bg-black/20 backdrop-blur-lg border border-white/20 rounded-2xl p-3 flex items-center justify-between shadow-lg">
            <div className="flex items-center">
              <img src="https://picsum.photos/seed/neurobridge/50/50" alt="NeuroBridge Logo" className="h-10 w-10 rounded-full border-2 border-cyan-400/50" />
              <h1 className="ml-4 text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-cyan-300">NeuroBridge</h1>
            </div>
            <nav className="flex items-center space-x-2 p-1 bg-black/20 rounded-full border border-white/10">
              <button
                onClick={() => setView('child')}
                className={`relative flex items-center px-4 py-2 rounded-full text-sm font-medium transition-colors duration-300 outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-900 ${
                  view === 'child' ? 'text-white' : 'text-gray-300 hover:text-white'
                }`}
              >
                {view === 'child' && <div className="absolute inset-0 bg-white/10 rounded-full shadow-inner shadow-cyan-500/20"></div>}
                <User className="w-5 h-5 mr-2" />
                <span className="relative">Child View</span>
              </button>
              <button
                onClick={() => setView('caregiver')}
                className={`relative flex items-center px-4 py-2 rounded-full text-sm font-medium transition-colors duration-300 outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-900 ${
                  view === 'caregiver' ? 'text-white' : 'text-gray-300 hover:text-white'
                }`}
              >
                {view === 'caregiver' && <div className="absolute inset-0 bg-white/10 rounded-full shadow-inner shadow-cyan-500/20"></div>}
                <BarChart3 className="w-5 h-5 mr-2" />
                <span className="relative">Caregiver View</span>
              </button>
            </nav>
          </div>
        </div>
      </header>
      <main>
        {renderView()}
      </main>
    </div>
  );
};

export default App;
