import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, Emotion } from '../types';
import { getChatResponse, getTextEmotion } from '../services/geminiService';
import { Send, Bot } from 'lucide-react';
import { emotionStyles } from './EmotionDisplay';
import Card from './common/Card';
import EmotionLabel from './common/EmotionLabel';

interface ChatWindowProps {
  currentEmotion: Emotion;
}

const PulsingDots: React.FC = () => (
  <div className="flex space-x-1">
    <div className="w-2 h-2 bg-cyan-300 rounded-full animate-pulse [animation-delay:-0.3s]"></div>
    <div className="w-2 h-2 bg-cyan-300 rounded-full animate-pulse [animation-delay:-0.15s]"></div>
    <div className="w-2 h-2 bg-cyan-300 rounded-full animate-pulse"></div>
  </div>
);

const ChatWindow: React.FC<ChatWindowProps> = ({ currentEmotion }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { sender: 'ai', text: `Hi there! I'm Sparky, your robot friend! How are you feeling today? 😊` }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSend = async () => {
    if (input.trim() === '' || isLoading) return;

    const userMessageText = input;
    setInput('');
    setIsLoading(true);

    const emotionAnalysis = await getTextEmotion(userMessageText);

    const userMessage: ChatMessage = {
      sender: 'user',
      text: userMessageText,
      textEmotionAnalysis: emotionAnalysis ?? undefined,
    };
    setMessages(prev => [...prev, userMessage]);

    const aiResponseText = await getChatResponse(userMessageText, currentEmotion);
    const aiMessage: ChatMessage = { sender: 'ai', text: aiResponseText };
    
    setMessages(prev => [...prev, aiMessage]);
    setIsLoading(false);
  };
  
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  const currentEmotionStyle = emotionStyles[currentEmotion];

  return (
    <Card className="flex flex-col h-full">
      <div className="p-4 border-b border-white/20 flex items-center gap-3">
        <div className="bg-cyan-400/20 p-2 rounded-full text-cyan-300 border border-cyan-400/30">
          <Bot className="w-6 h-6" />
        </div>
        <h3 className="text-xl font-bold text-gray-100">Chat with Sparky</h3>
      </div>
      <div className="flex-grow p-4 overflow-y-auto space-y-4">
        {messages.map((msg, index) => (
          <div key={index} className={`flex items-end gap-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.sender === 'ai' && <div className="w-8 h-8 bg-gray-700 rounded-full flex items-center justify-center text-cyan-300 flex-shrink-0">🤖</div>}
            <div className={`flex flex-col gap-1.5 ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
              {msg.sender === 'user' && msg.textEmotionAnalysis && (
                <EmotionLabel analysis={msg.textEmotionAnalysis} />
              )}
              <div
                className={`max-w-xs md:max-w-sm lg:max-w-md px-4 py-2.5 rounded-2xl transition-all duration-500 ease-in-out ${
                  msg.sender === 'user'
                    ? 'bg-cyan-500/80 backdrop-blur-sm text-white rounded-br-none'
                    : 'bg-black/20 backdrop-blur-sm text-gray-200 rounded-bl-none border'
                }`}
                style={{ borderColor: msg.sender === 'ai' ? currentEmotionStyle.glowColor : 'transparent' }}
              >
                {msg.text}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start gap-2">
            <div className="w-8 h-8 bg-gray-700 rounded-full flex items-center justify-center text-cyan-300 flex-shrink-0">🤖</div>
            <div className="bg-black/20 backdrop-blur-sm text-gray-200 rounded-2xl rounded-bl-none px-4 py-3 flex items-center space-x-3 border" style={{ borderColor: currentEmotionStyle.glowColor }}>
              <PulsingDots />
              <span className="text-sm italic text-gray-400">Sparky is thinking...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="p-4 border-t border-white/20">
        <div className="flex items-center bg-black/30 rounded-full border border-white/20 focus-within:ring-2 focus-within:ring-cyan-400 transition-shadow">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your message..."
            className="flex-grow bg-transparent px-5 py-2.5 outline-none text-gray-200 placeholder-gray-500"
            disabled={isLoading}
          />
          <button onClick={handleSend} disabled={isLoading || !input.trim()} className="p-2 m-1.5 bg-cyan-500 text-white rounded-full disabled:bg-gray-500/50 hover:bg-cyan-600 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-900">
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </Card>
  );
};

export default ChatWindow;