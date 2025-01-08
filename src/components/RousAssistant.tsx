import React, { useState, useEffect, useRef } from 'react';
import { Volume2, MessageSquare, Loader, Mic } from 'lucide-react';
import { VoiceAssistantService } from '../services/VoiceAssistantService';

const RousAssistant = () => {
  const [isActive, setIsActive] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [messages, setMessages] = useState<Array<{
    id: number;
    text: string;
    isUser: boolean;
    timestamp: string;
  }>>([]);
  const [audioLevel, setAudioLevel] = useState(0);
  const [isSupported, setIsSupported] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const voiceServiceRef = useRef<VoiceAssistantService | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Check browser support
    if (!('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) {
      setIsSupported(false);
      addMessage("Lo siento, tu navegador no soporta reconocimiento de voz.", false);
      return;
    }

    // Initialize voice service
    voiceServiceRef.current = new VoiceAssistantService();
    
    // Request microphone permission
    navigator.mediaDevices.getUserMedia({ audio: true })
      .then(() => {
        voiceServiceRef.current?.startListening();
        addMessage("¡Hola! Di 'Rous' para activarme.", false);
      })
      .catch(() => {
        setIsSupported(false);
        addMessage("Por favor, permite el acceso al micrófono para usar el asistente.", false);
      });

    // Listen for activation events
    const handleActivation = () => {
      setIsActive(true);
      setIsProcessing(true);
      addMessage("¡Hola! ¿En qué puedo ayudarte?", false);
      setTimeout(() => setIsProcessing(false), 1000);
    };

    window.addEventListener('assistantActivated', handleActivation);

    // Simulate audio visualization
    const interval = setInterval(() => {
      setAudioLevel(Math.random());
    }, 100);

    return () => {
      clearInterval(interval);
      window.removeEventListener('assistantActivated', handleActivation);
      if (voiceServiceRef.current) {
        voiceServiceRef.current.stopListening();
      }
    };
  }, []);

  const addMessage = (text: string, isUser = false) => {
    setMessages(prev => [...prev, {
      id: Date.now(),
      text,
      isUser,
      timestamp: new Date().toLocaleTimeString()
    }]);
  };

  const handleMicTap = () => {
    if (!isSupported) {
      addMessage("Lo siento, el reconocimiento de voz no está disponible.", false);
      return;
    }

    if (voiceServiceRef.current) {
      if (!isActive) {
        voiceServiceRef.current.startListening();
        setIsActive(true);
        addMessage("Escuchando...", false);
      } else {
        voiceServiceRef.current.stopListening();
        setIsActive(false);
        addMessage("Asistente en pausa. Toca el micrófono para reactivar.", false);
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-b from-purple-50 to-blue-50 flex flex-col safe-area-inset-bottom">
      {/* Header */}
      <div className="bg-purple-600 text-white p-4 flex items-center justify-between shadow-lg safe-area-inset-top">
        <h1 className="text-xl font-bold">Rous Assistant</h1>
        <div className="flex items-center space-x-2">
          <div className={`w-3 h-3 rounded-full ${isActive ? 'bg-green-400 animate-pulse' : 'bg-gray-400'}`} />
          <span className="text-sm">{isActive ? 'Activo' : 'En espera'}</span>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 overscroll-contain">
        {messages.map(message => (
          <div
            key={message.id}
            className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-lg p-3 ${
                message.isUser
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-100'
              }`}
            >
              <p className="break-words">{message.text}</p>
              <span className="text-xs opacity-70">{message.timestamp}</span>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Audio Visualization */}
      {isSupported && (
        <div className="h-16 bg-purple-50 relative overflow-hidden border-t border-purple-100">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="flex items-end space-x-0.5">
              {[...Array(32)].map((_, i) => (
                <div
                  key={i}
                  className="w-1 bg-purple-400 rounded-full"
                  style={{
                    height: `${Math.abs(Math.sin(i + audioLevel * 10)) * 60}%`,
                    transition: 'height 0.1s ease'
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Status Bar */}
      <div className="bg-white p-4 border-t border-gray-200 flex items-center justify-between safe-area-inset-bottom">
        <div className="flex items-center space-x-2">
          {isProcessing ? (
            <Loader className="w-5 h-5 text-purple-600 animate-spin" />
          ) : (
            <Volume2 className="w-5 h-5 text-purple-600" />
          )}
          <span className="text-sm text-gray-600">
            {isProcessing ? 'Procesando...' : isActive ? 'Escuchando' : 'En espera'}
          </span>
        </div>
        <button
          onClick={handleMicTap}
          disabled={!isSupported}
          className={`w-12 h-12 rounded-full flex items-center justify-center shadow-lg active:scale-95 transition-transform ${
            isSupported ? 'bg-purple-600' : 'bg-gray-400'
          }`}
        >
          <Mic className="w-6 h-6 text-white" />
        </button>
      </div>
    </div>
  );
};

export default RousAssistant;