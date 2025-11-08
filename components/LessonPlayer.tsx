import React, { useState, useEffect, useCallback } from 'react';
import { Lesson, Emotion } from '../types';
import { generateLesson } from '../services/geminiService';
import Spinner from './common/Spinner';
import { Lightbulb, RefreshCw, Star, XCircle } from 'lucide-react';
import Card from './common/Card';

interface LessonPlayerProps {
  currentEmotion: Emotion;
}

const LessonPlayer: React.FC<LessonPlayerProps> = ({ currentEmotion }) => {
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);

  const fetchLesson = useCallback(async () => {
    setIsLoading(true);
    setLesson(null);
    setSelectedAnswer(null);
    setIsCorrect(null);
    setShowFeedback(false);
    const newLesson = await generateLesson(currentEmotion);
    setLesson(newLesson);
    setIsLoading(false);
  }, [currentEmotion]);

  useEffect(() => {
    fetchLesson();
  }, [fetchLesson]);

  const handleAnswer = (option: string) => {
    if (showFeedback) return;
    setSelectedAnswer(option);
    const correct = option === lesson?.correctAnswer;
    setIsCorrect(correct);
    setShowFeedback(true);
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-gray-400">
          <Spinner />
          <p className="mt-4">Creating a special lesson just for you...</p>
        </div>
      );
    }

    if (!lesson) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-gray-400">
          <p>Oops! Could not create a lesson right now.</p>
          <button onClick={fetchLesson} className="mt-4 px-4 py-2 bg-cyan-500/80 text-white rounded-lg flex items-center gap-2 hover:bg-cyan-500">
            <RefreshCw className="w-4 h-4" /> Try Again
          </button>
        </div>
      );
    }
    
    return (
      <div className="p-6 h-full flex flex-col">
        <h3 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-cyan-200 mb-2">{lesson.title}</h3>
        <p className="text-gray-300 mb-4 italic">"{lesson.story}"</p>
        <p className="text-lg font-semibold text-gray-100 mb-4">{lesson.question}</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
          {lesson.options.map((option, index) => {
            const isSelected = selectedAnswer === option;
            let buttonClass = 'bg-white/5 hover:bg-white/10 border-white/20 text-gray-200';
            if (showFeedback && isSelected) {
              buttonClass = isCorrect ? 'bg-green-500/30 border-green-400 text-white ring-2 ring-green-400' : 'bg-red-500/30 border-red-400 text-white ring-2 ring-red-400';
            } else if (showFeedback && option === lesson.correctAnswer) {
              buttonClass = 'bg-green-500/30 border-green-400 text-white';
            }
            
            return (
              <button key={index} onClick={() => handleAnswer(option)} disabled={showFeedback} className={`p-4 rounded-lg border text-left transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${buttonClass}`}>
                {option}
              </button>
            );
          })}
        </div>
        {showFeedback && (
          <div className={`p-4 rounded-lg mt-auto animate-in fade-in duration-300 ${isCorrect ? 'bg-green-500/20 text-green-200' : 'bg-red-500/20 text-red-200'}`}>
            <h4 className="font-bold flex items-center gap-2">
              {isCorrect ? <Star className="w-5 h-5 text-yellow-400" /> : <XCircle className="w-5 h-5" />}
              {isCorrect ? 'Great job!' : 'That\'s a good try!'}
            </h4>
            <p className="mt-1">{lesson.feedback}</p>
          </div>
        )}
      </div>
    );
  };

  return (
    <Card className="h-full flex flex-col">
      <div className="p-4 border-b border-white/20 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="bg-yellow-400/20 p-2 rounded-full text-yellow-300 border border-yellow-400/30">
            <Lightbulb className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-gray-100">Discovery Zone</h3>
        </div>
        <button onClick={fetchLesson} className="p-2 rounded-full text-gray-400 hover:bg-white/10 hover:text-white transition-colors" title="Get a new lesson">
          <RefreshCw className="w-5 h-5" />
        </button>
      </div>
      <div className="flex-grow relative overflow-y-auto">
        {renderContent()}
      </div>
    </Card>
  );
};

export default LessonPlayer;
