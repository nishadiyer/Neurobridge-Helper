import { useState, useEffect, useRef, useCallback } from 'react';
import { getFaceEmotion } from '../services/geminiService';
import { EmotionAnalysis } from '../types';

const ANALYSIS_INTERVAL = 8000; // Analyze a frame every 8 seconds

export const useFaceAnalysis = (
  videoRef: React.RefObject<HTMLVideoElement>,
  isCameraOn: boolean
) => {
  const [analysis, setAnalysis] = useState<EmotionAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const processFrame = useCallback(async () => {
    if (isAnalyzing || !isCameraOn || !videoRef.current || videoRef.current.readyState < 3) {
      return;
    }

    if (!canvasRef.current) {
      canvasRef.current = document.createElement('canvas');
    }
    const canvas = canvasRef.current;
    const video = videoRef.current;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    if (canvas.width === 0 || canvas.height === 0) {
      return;
    }
    
    const context = canvas.getContext('2d');
    if (!context) return;

    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    const imageMimeType = 'image/jpeg';
    const imageDataUrl = canvas.toDataURL(imageMimeType, 0.8);
    const base64 = imageDataUrl.split(',')[1];
    
    if (!base64) return;

    setIsAnalyzing(true);
    try {
      const result = await getFaceEmotion(base64, imageMimeType);
      if (result) {
        setAnalysis(result);
      }
    } catch (error) {
      console.error("Failed to process video frame:", error);
    } finally {
      setIsAnalyzing(false);
    }
  }, [videoRef, isCameraOn, isAnalyzing]);

  useEffect(() => {
    if (isCameraOn) {
      const intervalId = setInterval(processFrame, ANALYSIS_INTERVAL);
      return () => clearInterval(intervalId);
    }
  }, [isCameraOn, processFrame]);

  return { analysis, isAnalyzing };
};