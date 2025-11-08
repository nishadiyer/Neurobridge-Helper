import React from 'react';
import { Emotion } from '../types';
import Tooltip from './common/Tooltip';
import { Info, Mic, Camera } from 'lucide-react';

interface EmotionDisplayProps {
  emotion: Emotion;
  isAnalyzingVoice?: boolean;
  isAnalyzingFace?: boolean;
  analysisReasoning?: string;
}

export const emotionStyles: Record<Emotion, { emoji: string; color: string; text: string, glowColor: string, tooltipText: string }> = {
  [Emotion.Happy]: { emoji: '😊', color: 'border-yellow-300', text: 'text-yellow-300', glowColor: 'rgba(253, 224, 71, 0.5)', tooltipText: "It's wonderful to see you shining so brightly! Keep sharing your joy." },
  [Emotion.Calm]: { emoji: '😌', color: 'border-green-300', text: 'text-green-300', glowColor: 'rgba(134, 239, 172, 0.5)', tooltipText: "Feeling peaceful is like a warm, cozy blanket. Enjoy this quiet moment." },
  [Emotion.Curious]: { emoji: '🤔', color: 'border-blue-300', text: 'text-blue-300', glowColor: 'rgba(147, 197, 253, 0.5)', tooltipText: "Your amazing brain is full of questions! Exploring new things is so much fun." },
  [Emotion.Anxious]: { emoji: '😟', color: 'border-purple-300', text: 'text-purple-300', glowColor: 'rgba(196, 181, 253, 0.5)', tooltipText: "You may be feeling a bit worried. It's okay. How about a deep breath? In... and out." },
  [Emotion.Sad]: { emoji: '😢', color: 'border-indigo-300', text: 'text-indigo-300', glowColor: 'rgba(165, 180, 252, 0.5)', tooltipText: "It's okay to feel sad sometimes. Remember, clouds pass and the sun will shine again. I'm here for you." },
  [Emotion.Frustrated]: { emoji: '😠', color: 'border-red-300', text: 'text-red-300', glowColor: 'rgba(252, 165, 165, 0.5)', tooltipText: "It's tough when things don't go right. Maybe taking a short break could help clear the clouds?" },
  [Emotion.Neutral]: { emoji: '😐', color: 'border-gray-400', text: 'text-gray-400', glowColor: 'rgba(156, 163, 175, 0.5)', tooltipText: "Just being here is perfectly okay. No need to feel any special way. We can just be." },
};

const EmotionDisplay: React.FC<EmotionDisplayProps> = ({ emotion, isAnalyzingVoice, isAnalyzingFace, analysisReasoning }) => {
  const style = emotionStyles[emotion] || emotionStyles[Emotion.Neutral];
  const tooltipContent = analysisReasoning || style.tooltipText;

  return (
    <div className="flex-grow text-center md:text-left transition-all duration-500">
      <p className="text-gray-400 text-sm mb-2">I'm sensing you're feeling...</p>
      <div className={`inline-flex items-center gap-4 py-3 transition-colors duration-500`}>
        <span className="text-6xl animate-in fade-in zoom-in-75 duration-500">{style.emoji}</span>
        <div className="flex items-center gap-3">
            <span 
              className={`text-4xl font-bold ${style.text} animate-in fade-in duration-500`}
              style={{ textShadow: `0 0 15px ${style.glowColor}` }}
            >
              {emotion}
            </span>
            <Tooltip content={tooltipContent}>
              <Info className="w-5 h-5 text-gray-400 hover:text-white transition-colors cursor-help" />
            </Tooltip>
            {isAnalyzingVoice && (
              <div className="relative">
                <Mic className="w-5 h-5 text-cyan-400 animate-pulse" />
              </div>
            )}
            {isAnalyzingFace && (
               <div className="relative">
                <Camera className="w-5 h-5 text-purple-400 animate-pulse" />
              </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default EmotionDisplay;