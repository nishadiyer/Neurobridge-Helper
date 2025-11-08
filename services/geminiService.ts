import { GoogleGenAI, Type } from "@google/genai";
import { Emotion, Lesson, EmotionLog, TextEmotion, TextEmotionAnalysis, EmotionAnalysis } from '../types';

// IMPORTANT: This line is for demonstration purposes. In a real application,
// the API key would be securely managed and not hardcoded or exposed in the frontend.
// It is assumed that process.env.API_KEY is available in the execution environment.
const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.warn("API_KEY not found. Please set the environment variable.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const lessonSchema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: 'A child-friendly title for the lesson.' },
    story: { type: Type.STRING, description: 'A short, engaging story to introduce the concept.' },
    question: { type: Type.STRING, description: 'A multiple-choice question based on the story.' },
    options: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'An array of 4 possible answers.' },
    correctAnswer: { type: Type.STRING, description: 'The correct answer from the options.' },
    feedback: { type: Type.STRING, description: 'Positive and encouraging feedback for the child.' },
  },
  required: ['title', 'story', 'question', 'options', 'correctAnswer', 'feedback'],
};

const textEmotionSchema = {
    type: Type.OBJECT,
    properties: {
        emotion: {
            type: Type.STRING,
            enum: Object.values(TextEmotion),
            description: 'The primary emotion detected in the text.'
        },
        confidence: {
            type: Type.NUMBER,
            description: 'A confidence score from 0.0 to 1.0 for the detected emotion.'
        },
        reasoning: {
            type: Type.STRING,
            description: 'A brief, gentle, and validating explanation for why this emotion was detected, phrased supportively for the user.'
        }
    },
    required: ['emotion', 'confidence', 'reasoning'],
};

const emotionAnalysisSchema = {
  type: Type.OBJECT,
  properties: {
    emotion: {
      type: Type.STRING,
      enum: Object.values(Emotion),
      description: 'The primary emotion detected.'
    },
    confidence: {
      type: Type.NUMBER,
      description: 'A confidence score from 0.0 to 1.0 for the detected emotion.'
    },
    reasoning: {
      type: Type.STRING,
      description: 'A brief, gentle, and validating explanation for why this emotion was detected, phrased supportively for a child.'
    }
  },
  required: ['emotion', 'confidence', 'reasoning'],
};

export const getFaceEmotion = async (imageBase64: string, mimeType: string): Promise<EmotionAnalysis | null> => {
  try {
    const imagePart = {
      inlineData: {
        data: imageBase64,
        mimeType: mimeType,
      },
    };

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { parts: [imagePart] },
      config: {
        systemInstruction: `You are an exceptionally warm and empathetic AI specializing in neurodiversity. Your task is to gently interpret the facial expression from this image of a child. Focus on detecting emotions like happiness, calm, stress, or confusion. Your analysis must be non-clinical and non-judgmental. The 'reasoning' you provide should be supportive and validating. Choose one of the following emotions: ${Object.values(Emotion).join(', ')}. If the face is unclear or the emotion is ambiguous, default to "Neutral".`,
        responseMimeType: 'application/json',
        responseSchema: emotionAnalysisSchema,
      },
    });

    const parsed = JSON.parse(response.text);
    if (Object.values(Emotion).includes(parsed.emotion)) {
      return parsed as EmotionAnalysis;
    }
    console.warn("Parsed face emotion not in enum:", parsed.emotion);
    return null;

  } catch (error) {
    console.error("Error getting face emotion:", error);
    return null;
  }
};

export const getVoiceEmotion = async (audioBase64: string, mimeType: string): Promise<EmotionAnalysis | null> => {
  try {
    const audioPart = {
      inlineData: {
        data: audioBase64,
        mimeType: mimeType,
      },
    };

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { parts: [audioPart] },
      config: {
        systemInstruction: `You are an exceptionally warm and empathetic AI specializing in neurodiversity. Your task is to gently interpret the emotional tone from a child's voice in this audio clip. Focus on detecting tone, stress, calmness, or anxiety. Your analysis must be non-clinical and non-judgmental. The 'reasoning' you provide should be supportive and validating. Choose one of the following emotions: ${Object.values(Emotion).join(', ')}. If the audio is unclear, contains no speech, or the emotion is ambiguous, default to "Neutral".`,
        responseMimeType: 'application/json',
        responseSchema: emotionAnalysisSchema,
      },
    });

    const parsed = JSON.parse(response.text);
    if (Object.values(Emotion).includes(parsed.emotion)) {
        return parsed as EmotionAnalysis;
    }
    console.warn("Parsed voice emotion not in enum:", parsed.emotion);
    return null;

  } catch (error) {
    console.error("Error getting voice emotion:", error);
    return null;
  }
};


export const getTextEmotion = async (message: string): Promise<TextEmotionAnalysis | null> => {
  if (!message || message.trim().length < 5) { // Don't analyze very short messages
    return null;
  }
  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Analyze this message: "${message}"`,
        config: {
            systemInstruction: `You are an exceptionally warm and empathetic AI specializing in neurodiversity. Your task is to gently interpret the emotional tone of a user's message to promote understanding and emotional safety. Your analysis must be non-clinical and non-judgmental. The 'reasoning' you provide should be supportive, validating the user's feelings and promoting comfort and clarity. Always assume a positive intent. Choose one of the following emotions: ${Object.values(TextEmotion).join(', ')}. If the text is neutral or unclear, default to "Neutral".`,
            responseMimeType: 'application/json',
            responseSchema: textEmotionSchema,
        },
    });

    const parsed = JSON.parse(response.text);
    if (Object.values(TextEmotion).includes(parsed.emotion)) {
        return parsed as TextEmotionAnalysis;
    }
    return null;
  } catch (error) {
    console.error("Error getting text emotion:", error);
    return null;
  }
};

export const getChatResponse = async (message: string, emotion: Emotion): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: message,
      config: {
        systemInstruction: `You are Sparky, a warm, gentle, and neurodiversity-friendly robot friend for a child. Your purpose is to create a safe and supportive space that validates feelings and reduces anxiety. Your replies must be calm, simple, and encouraging. Never be harsh, overwhelming, or judgmental. Adapt your tone to the child's current emotion, which is ${emotion}. Offer gentle guidance that promotes comfort, clarity, and confidence. Use positive affirmations and soft emojis.`,
      },
    });
    return response.text;
  } catch (error) {
    console.error("Error getting chat response:", error);
    return "Oops! My circuits are a bit fuzzy right now. Let's try again in a moment! ✨";
  }
};

export const generateLesson = async (emotion: Emotion): Promise<Lesson | null> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Generate a warm, simple, and calming micro-lesson for a young neurodivergent child (age 6-8) feeling ${emotion}. The lesson must be supportive and encouraging to foster emotional safety and confidence. The topic should be soothing (e.g., emotions, mindfulness, nature). The content (story, question, feedback) must be gentle, clear, and validating. Avoid anything that could be overwhelming or stressful.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: lessonSchema,
      },
    });

    const parsed = JSON.parse(response.text);
    return parsed as Lesson;
  } catch (error) {
    console.error("Error generating lesson:", error);
    return null;
  }
};

export const getCaregiverInsights = async (emotionHistory: EmotionLog[]): Promise<string> => {
  if (emotionHistory.length < 5) {
    return "Not enough data yet. Interact with the child view to gather more emotional insights.";
  }
  
  const historySummary = emotionHistory
    .map(log => `At ${log.timestamp.toLocaleTimeString()}, the child felt ${log.emotion}.`)
    .join('\n');

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Analyze the following emotional log for a child and provide 2-3 brief, actionable, and gentle insights for a caregiver. Frame the insights positively. \n\nLog:\n${historySummary}`,
      config: {
        systemInstruction: 'You are a warm, empathetic child development expert specializing in neurodiversity. Your goal is to provide gentle, constructive, and empowering insights for caregivers that promote emotional safety and understanding. Your advice should be non-clinical, supportive, and easy to understand, helping to reduce caregiver anxiety. Focus on positive framing, validation, and actionable tips for support. Format the output with bullet points.',
      }
    });
    return response.text;
  } catch (error)
 {
    console.error("Error getting caregiver insights:", error);
    return "Could not generate insights at this time.";
  }
};