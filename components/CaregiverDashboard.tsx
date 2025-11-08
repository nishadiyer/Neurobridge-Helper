import React, { useState, useEffect, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Emotion, EmotionLog } from '../types';
import { getCaregiverInsights } from '../services/geminiService';
import Spinner from './common/Spinner';
import Card from './common/Card';
import { BrainCircuit, PieChart } from 'lucide-react';

interface CaregiverDashboardProps {
  emotionHistory: EmotionLog[];
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-black/40 backdrop-blur-md p-3 rounded-lg border border-white/20">
        <p className="label text-gray-200">{`${label} : ${payload[0].value}`}</p>
      </div>
    );
  }

  return null;
};

const CaregiverDashboard: React.FC<CaregiverDashboardProps> = ({ emotionHistory }) => {
  const [insights, setInsights] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchInsights = async () => {
      setIsLoading(true);
      const result = await getCaregiverInsights(emotionHistory);
      setInsights(result);
      setIsLoading(false);
    };

    if (emotionHistory.length > 0) {
      fetchInsights();
    } else {
      setInsights('No emotion data available yet. Please use the child view to start tracking.');
    }
  }, [emotionHistory]);
  
  const emotionFrequency = useMemo(() => {
    const counts = emotionHistory.reduce((acc, log) => {
      acc[log.emotion] = (acc[log.emotion] || 0) + 1;
      return acc;
    }, {} as Record<Emotion, number>);

    return Object.values(Emotion).map(emotion => ({
      name: emotion,
      count: counts[emotion] || 0,
    }));
  }, [emotionHistory]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <div className="p-6">
          <h3 className="text-xl font-semibold text-gray-200 mb-4 flex items-center"><PieChart className="w-6 h-6 mr-2 text-cyan-300"/>Emotion Frequency</h3>
          <p className="text-sm text-gray-400 mb-4">A snapshot of emotions recorded recently.</p>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <BarChart data={emotionFrequency} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.1)" />
                <XAxis dataKey="name" tick={{ fill: '#A0A0B0' }} />
                <YAxis allowDecimals={false} tick={{ fill: '#A0A0B0' }} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255, 255, 255, 0.1)' }} />
                <Legend wrapperStyle={{ color: '#E0E0E0' }} />
                <Bar dataKey="count" name="Count" fill="rgba(0, 245, 212, 0.6)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </Card>
      <Card>
        <div className="p-6">
          <h3 className="text-xl font-semibold text-gray-200 mb-4 flex items-center"><BrainCircuit className="w-6 h-6 mr-2 text-cyan-300"/>AI-Powered Insights</h3>
          <p className="text-sm text-gray-400 mb-4">Gentle suggestions based on recent emotional patterns.</p>
          {isLoading ? (
            <div className="flex items-center justify-center h-48 text-gray-400">
              <Spinner />
              <span className="ml-4">Analyzing patterns...</span>
            </div>
          ) : (
            <div className="text-gray-300 space-y-3 prose prose-invert prose-p:my-1 prose-ul:my-1">{insights.split('\n').map((line, i) => <p key={i}>{line}</p>)}</div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default CaregiverDashboard;
