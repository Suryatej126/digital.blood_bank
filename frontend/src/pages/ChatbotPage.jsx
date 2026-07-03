import React, { useState, useRef, useEffect } from 'react';
import { Bot, Mic, Send, Volume2, VolumeX, AlertTriangle, ArrowRight, Heart } from 'lucide-react';
import { chatbotAPI } from '../services/api';

export default function ChatbotPage() {
  const [messages, setMessages] = useState([
    { sender: 'bot', text: "Hello! I am your LifeSync AI Assistant. Ask me about blood bank stock availability, donation eligibility rules, or hospital requests. (Try saying: 'Is O- blood available?' or 'Can I donate blood?')", time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
  ]);
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [speakReplies, setSpeakReplies] = useState(true);
  const messagesEndRef = useRef(null);

  // Web Speech API Voice synthesis helper
  const speakText = (text) => {
    if ('speechSynthesis' in window && speakReplies) {
      window.speechSynthesis.cancel(); // Stop current speech
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  // Web Speech API Voice recognition helper
  const startSpeechRecognition = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Web Speech recognition is not supported in this browser. Please use Google Chrome.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      const speechToText = event.results[0][0].transcript;
      setInput(speechToText);
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error: ", event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userText = input;
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setMessages(prev => [...prev, { sender: 'user', text: userText, time: timestamp }]);
    setInput('');

    try {
      const res = await chatbotAPI.sendQuery(userText);
      const botResponse = res.data.response;
      setMessages(prev => [...prev, { sender: 'bot', text: botResponse, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
      speakText(botResponse);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div class="max-w-4xl mx-auto px-4 py-8 space-y-6">
      {/* Header Panel */}
      <div class="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div class="flex items-center gap-3">
          <div class="h-12 w-12 bg-red-100 text-red-600 rounded-xl flex items-center justify-center">
            <Bot class="h-6 w-6" />
          </div>
          <div>
            <h1 class="text-2xl font-bold font-display text-gray-900">LifeSync Voice Assistant</h1>
            <p class="text-xs text-gray-400">Rule-based chatbot with voice search & text-to-speech replies.</p>
          </div>
        </div>

        <button
          onClick={() => setSpeakReplies(!speakReplies)}
          class={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-semibold transition ${
            speakReplies 
              ? 'bg-red-50 border-red-100 text-red-700' 
              : 'bg-gray-50 border-gray-200 text-gray-700'
          }`}
        >
          {speakReplies ? (
            <>
              <Volume2 class="h-4.5 w-4.5" /> Speak Replies: ON
            </>
          ) : (
            <>
              <VolumeX class="h-4.5 w-4.5" /> Speak Replies: OFF
            </>
          )}
        </button>
      </div>

      {/* Main Chat Box */}
      <div class="bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden flex flex-col h-[60vh]">
        {/* Messages list */}
        <div class="flex-grow p-6 overflow-y-auto space-y-4">
          {messages.map((msg, i) => {
            const isBot = msg.sender === 'bot';
            return (
              <div 
                key={`msg-${i}`} 
                class={`flex items-end gap-3 max-w-[80%] ${isBot ? 'mr-auto' : 'ml-auto flex-row-reverse'}`}
              >
                {isBot ? (
                  <div class="h-8 w-8 bg-red-100 text-red-600 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Bot class="h-4.5 w-4.5" />
                  </div>
                ) : (
                  <div class="h-8 w-8 bg-gray-950 text-white rounded-lg flex items-center justify-center flex-shrink-0 text-xs font-bold font-display">
                    U
                  </div>
                )}
                
                <div class="space-y-1">
                  <div class={`p-4 rounded-2xl text-sm leading-relaxed ${
                    isBot 
                      ? 'bg-gray-100 text-gray-800 rounded-bl-none' 
                      : 'bg-red-600 text-white rounded-br-none shadow-md shadow-red-600/10'
                  }`}>
                    {msg.text}
                  </div>
                  <span class="block text-[9px] text-gray-400 text-right">{msg.time}</span>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSend} class="p-4 bg-gray-50 border-t border-gray-100 flex items-center gap-3">
          <button
            type="button"
            onClick={startSpeechRecognition}
            class={`p-3 rounded-xl transition ${
              isListening 
                ? 'bg-red-600 text-white animate-pulse' 
                : 'bg-white border border-gray-200 text-gray-500 hover:text-red-600 hover:bg-red-50'
            }`}
            title="Speech Voice Input"
          >
            <Mic class="h-5 w-5" />
          </button>

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isListening ? "Listening... Speak now." : "Type a message or use speech..."}
            class="flex-grow bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-600 transition"
          />

          <button
            type="submit"
            class="p-3 bg-red-600 hover:bg-red-700 text-white rounded-xl shadow-lg shadow-red-600/10 transition"
          >
            <Send class="h-5 w-5" />
          </button>
        </form>
      </div>

      {/* Suggested prompts */}
      <div class="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
        <strong class="text-xs font-semibold text-gray-400 uppercase tracking-wider block">Suggested Questions</strong>
        <div class="flex flex-wrap gap-2">
          {[
            "Can I donate blood?",
            "Is O- blood available?",
            "How to request blood?",
            "When can I donate again?",
            "What is rare blood group?"
          ].map((prompt, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setInput(prompt)}
              class="px-3 py-2 bg-gray-50 hover:bg-red-50 text-gray-700 hover:text-red-700 border border-gray-200 hover:border-red-200 rounded-xl text-xs transition"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
