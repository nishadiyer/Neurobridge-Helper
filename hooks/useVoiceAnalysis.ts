import { useState, useEffect, useRef, useCallback } from 'react';
import { getVoiceEmotion } from '../services/geminiService';
import { EmotionAnalysis } from '../types';
import { blobToBase64 } from '../utils/blobToBase64';

const RECORDING_INTERVAL = 10000; // Check for new audio every 10 seconds
const CHUNK_DURATION = 5000; // Analyze a 5-second chunk

export const useVoiceAnalysis = (stream: MediaStream | null) => {
  const [analysis, setAnalysis] = useState<EmotionAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const handleDataAvailable = useCallback((event: BlobEvent) => {
    if (event.data.size > 0) {
      audioChunksRef.current.push(event.data);
    }
  }, []);

  const processAudio = useCallback(async () => {
    if (audioChunksRef.current.length === 0) {
      return;
    }
    
    setIsAnalyzing(true);
    const audioBlob = new Blob(audioChunksRef.current, { type: recorderRef.current?.mimeType });
    audioChunksRef.current = [];

    try {
      const base64 = await blobToBase64(audioBlob);
      const result = await getVoiceEmotion(base64, audioBlob.type);
      if (result) {
        setAnalysis(result);
      }
    } catch (error) {
      console.error("Failed to process audio:", error);
    } finally {
      setIsAnalyzing(false);
    }
  }, []);

  useEffect(() => {
    if (stream && stream.getAudioTracks().length > 0) {
      try {
        const options = { mimeType: 'audio/webm;codecs=opus' };
        if (!MediaRecorder.isTypeSupported(options.mimeType)) {
          console.log(`${options.mimeType} is not Supported, falling back to default.`);
          recorderRef.current = new MediaRecorder(stream);
        } else {
            recorderRef.current = new MediaRecorder(stream, options);
        }

        recorderRef.current.addEventListener('dataavailable', handleDataAvailable);
        recorderRef.current.addEventListener('stop', processAudio);

        const intervalId = setInterval(() => {
          if (recorderRef.current && recorderRef.current.state === 'inactive') {
            recorderRef.current.start();
            setTimeout(() => {
              if (recorderRef.current && recorderRef.current.state === 'recording') {
                recorderRef.current.stop();
              }
            }, CHUNK_DURATION);
          }
        }, RECORDING_INTERVAL);

        return () => {
          clearInterval(intervalId);
          if (recorderRef.current) {
            recorderRef.current.removeEventListener('dataavailable', handleDataAvailable);
            recorderRef.current.removeEventListener('stop', processAudio);
            if (recorderRef.current.state !== 'inactive') {
              recorderRef.current.stop();
            }
          }
        };
      } catch (e) {
        console.error("Error setting up MediaRecorder: ", e);
      }
    }
  }, [stream, handleDataAvailable, processAudio]);

  return { analysis, isAnalyzing };
};