import React from 'react';
import { TextEmotion, TextEmotionAnalysis } from '../../types';

export const textEmotionStyles: Record<TextEmotion, { color: string; emoji: string }> = {
  [TextEmotion.Happy]: { color: 'text-yellow-300', emoji: '😊' },
  [TextEmotion.Calm]: { color: 'text-green-300', emoji: '😌' },
  [TextEmotion.Confused]: { color: 'text-blue-300', emoji: '🤔' },
  [TextEmotion.Overwhelmed]: { color: 'text-purple-300', emoji: '😥' },
  [TextEmotion.Stressed]: { color: 'text-red-300', emoji: '😟' },
  [TextEmotion.Neutral]: { color: 'text-gray-400', emoji: '😐' },
};

interface EmotionLabelProps {
  analysis: TextEmotionAnalysis;
}

const EmotionLabel: React.FC<EmotionLabelProps> = ({ analysis }) => {
  const { emotion, confidence, reasoning } = analysis;
  const style = textEmotionStyles[emotion] || textEmotionStyles[TextEmotion.Neutral];

  return (
    <div className="group relative z-10">
      <div className={`flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-full cursor-default bg-black/20 border border-white/10 ${style.color}`}>
        <span>{style.emoji}</span>
        <span className="font-medium">{emotion}</span>
        <span className="opacity-70">({Math.round(confidence * 100)}%)</span>
      </div>
      <div className="absolute bottom-full mb-2 w-64 p-3 rounded-lg bg-gray-900 border border-white/20 text-white text-sm shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
        <p className="font-semibold text-gray-200">A gentle thought from Sparky...</p>
        <p className="mt-1 font-light text-gray-300">{reasoning}</p>
        <div className="absolute left-1/2 -translate-x-1/2 top-full w-0 h-0 border-x-8 border-x-transparent border-t-8 border-t-gray-900"></div>
      </div>
    </div>
  );
};

export default EmotionLabel;
