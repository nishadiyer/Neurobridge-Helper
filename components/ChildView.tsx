import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Emotion, EmotionLog, EmotionAnalysis } from '../types';
import ChatWindow from './ChatWindow';
import LessonPlayer from './LessonPlayer';
import EmotionDisplay from './EmotionDisplay';
import { CameraOff, Video } from 'lucide-react';
import { emotionStyles } from './EmotionDisplay';
import Card from './common/Card';
import { useVoiceAnalysis } from '../hooks/useVoiceAnalysis';
import { useFaceAnalysis } from '../hooks/useFaceAnalysis';

interface ChildViewProps {
  addEmotionLog: (log: EmotionLog) => void;
}

const ChildView: React.FC<ChildViewProps> = ({ addEmotionLog }) => {
  const [currentEmotion, setCurrentEmotion] = useState<Emotion>(Emotion.Neutral);
  const [currentAnalysis, setCurrentAnalysis] = useState<EmotionAnalysis | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [permissionsError, setPermissionsError] = useState(false);
  const [mediaStream, setMediaStream] = useState<MediaStream | null>(null);

  const { analysis: voiceAnalysis, isAnalyzing: isAnalyzingVoice } = useVoiceAnalysis(mediaStream);
  const { analysis: faceAnalysis, isAnalyzing: isAnalyzingFace } = useFaceAnalysis(videoRef, isCameraOn);

  const startCamera = useCallback(async () => {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setMediaStream(stream);
        setIsCameraOn(true);
        setPermissionsError(false);
      } catch (err) {
        console.error("Error accessing media devices.", err);
        setPermissionsError(true);
        setIsCameraOn(false);
        setMediaStream(null);
      }
    }
  }, []);
  
  const stopCamera = useCallback(() => {
    if (mediaStream) {
      mediaStream.getTracks().forEach(track => track.stop());
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
      setIsCameraOn(false);
      setMediaStream(null);
    }
  }, [mediaStream]);
  
  useEffect(() => {
    startCamera();

    return () => {
      stopCamera();
    };
  }, [startCamera, stopCamera]);

  useEffect(() => {
    if (voiceAnalysis) {
      setCurrentEmotion(voiceAnalysis.emotion);
      setCurrentAnalysis(voiceAnalysis);
      addEmotionLog({ emotion: voiceAnalysis.emotion, timestamp: new Date() });
    }
  }, [voiceAnalysis, addEmotionLog]);

  useEffect(() => {
    if (faceAnalysis) {
      setCurrentEmotion(faceAnalysis.emotion);
      setCurrentAnalysis(faceAnalysis);
      addEmotionLog({ emotion: faceAnalysis.emotion, timestamp: new Date() });
    }
  }, [faceAnalysis, addEmotionLog]);


  const currentEmotionStyle = emotionStyles[currentEmotion];

  return (
    <div className="container mx-auto p-4 grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-104px)]">
      {/* Left Column: Emotion and Lessons */}
      <div className="lg:col-span-2 flex flex-col gap-6">
        <Card className="p-6 flex flex-col md:flex-row items-center gap-6 transition-all duration-500" style={{
          boxShadow: `0 0 20px 5px ${currentEmotionStyle.glowColor}, 0 0 5px 1px ${currentEmotionStyle.glowColor} inset`,
          borderColor: currentEmotionStyle.glowColor,
        }}>
          <div className="relative w-40 h-40 flex-shrink-0">
            <div className="w-full h-full rounded-full overflow-hidden border-4" style={{ borderColor: currentEmotionStyle.glowColor }}>
                <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover transform -scale-x-100"></video>
            </div>
            {!isCameraOn && (
              <div className="absolute inset-0 bg-gray-800/80 rounded-full flex flex-col items-center justify-center text-white p-2 text-center">
                <CameraOff className="w-8 h-8 mb-2" />
                <span className="text-xs">{permissionsError ? "Camera denied" : "Camera off"}</span>
              </div>
            )}
             <button onClick={isCameraOn ? stopCamera : startCamera} className="absolute bottom-2 right-2 bg-black/50 backdrop-blur-sm text-white p-2 rounded-full hover:bg-black/75 transition-colors">
                {isCameraOn ? <Video className="w-4 h-4" /> : <CameraOff className="w-4 h-4" />}
             </button>
          </div>
          <EmotionDisplay 
            emotion={currentEmotion} 
            isAnalyzingVoice={isAnalyzingVoice}
            isAnalyzingFace={isAnalyzingFace}
            analysisReasoning={currentAnalysis?.reasoning} 
          />
        </Card>
        <div className="flex-grow min-h-0">
          <LessonPlayer currentEmotion={currentEmotion} />
        </div>
      </div>

      {/* Right Column: Chat */}
      <div className="lg:col-span-1 min-h-0">
        <ChatWindow currentEmotion={currentEmotion} />
      </div>
    </div>
  );
};

export default ChildView;