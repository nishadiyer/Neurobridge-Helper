
export enum Emotion {
  Happy = 'Happy',
  Calm = 'Calm',
  Curious = 'Curious',
  Anxious = 'Anxious',
  Sad = 'Sad',
  Frustrated = 'Frustrated',
  Neutral = 'Neutral',
}

export enum TextEmotion {
  Happy = 'Happy',
  Calm = 'Calm',
  Confused = 'Confused',
  Overwhelmed = 'Overwhelmed',
  Stressed = 'Stressed',
  Neutral = 'Neutral',
}

export interface TextEmotionAnalysis {
  emotion: TextEmotion;
  confidence: number;
  reasoning: string;
}

export interface EmotionAnalysis {
  emotion: Emotion;
  confidence: number;
  reasoning: string;
}

export interface ChatMessage {
  sender: 'user' | 'ai';
  text: string;
  textEmotionAnalysis?: TextEmotionAnalysis;
}

export interface Lesson {
  title: string;
  story: string;
  question: string;
  options: string[];
  correctAnswer: string;
  feedback: string;
}

export interface EmotionLog {
  emotion: Emotion;
  timestamp: Date;
}