
/**
 * @file useChat.ts
 * @version 3.0
 * @description State engine proxy with localStorage hooks to persist chat logs, history, and booking handoffs.
 */

import { useState, useRef, useEffect, useCallback } from 'react';
import type { Message } from '../types';
import { ai, getSystemInstruction, bookAppointmentFunctionDeclaration } from '../services/geminiService';
import { GenerateContentResponse, FunctionCall, Content } from '@google/genai';
import { format, parseISO, isValid } from 'date-fns';


export const useChat = () => {
  const welcomeMessage: Message = {
    id: 'init-message',
    role: 'model',
    text: "Welcome to PowerWash Pro! I'm your AI receptionist. I can help you book an appointment. To get started, could you please provide your full name?",
  };

  const [messages, setMessages] = useState<Message[]>(() => {
    try {
      const saved = localStorage.getItem('powerwash_messages');
      return saved ? JSON.parse(saved) : [welcomeMessage];
    } catch (e) {
      console.error("Error reading powerwash_messages from localStorage", e);
      return [welcomeMessage];
    }
  });

  const [history, setHistory] = useState<Content[]>(() => {
    try {
      const saved = localStorage.getItem('powerwash_history');
      return saved ? JSON.parse(saved) : [{ role: 'model', parts: [{ text: welcomeMessage.text }] }];
    } catch (e) {
      console.error("Error reading powerwash_history from localStorage", e);
      return [{ role: 'model', parts: [{ text: welcomeMessage.text }] }];
    }
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastBooking, setLastBooking] = useState<any>(null);

  // Auto-save messages and history to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('powerwash_messages', JSON.stringify(messages));
      localStorage.setItem('powerwash_history', JSON.stringify(history));
    } catch (e) {
      console.error("Error saving state to localStorage", e);
    }
  }, [messages, history]);

  const resetChat = useCallback(() => {
    setMessages([welcomeMessage]);
    setHistory([{ role: 'model', parts: [{ text: welcomeMessage.text }] }]);
    setLastBooking(null);
    setError(null);
    try {
      localStorage.removeItem('powerwash_messages');
      localStorage.removeItem('powerwash_history');
    } catch (e) {
      console.error("Error clearing state from localStorage", e);
    }
  }, []);

  const clearLastBooking = useCallback(() => {
    setLastBooking(null);
  }, []);

  const getAIConfig = useCallback(() => {
    const now = new Date();
    const currentDateString = format(now, "eeee, MMMM do, yyyy 'at' h:mm a");
    return {
      systemInstruction: getSystemInstruction(currentDateString),
      tools: [{ functionDeclarations: [bookAppointmentFunctionDeclaration] }],
    };
  }, []);

  const handleToolCall = async (functionCall: FunctionCall, currentHistory: Content[]) => {
    const { name, args } = functionCall;
    if (name === 'bookAppointment') {
      let formattedDate = args.requestedDateTime as string;
      const parsed = parseISO(formattedDate);
      if (isValid(parsed)) {
        formattedDate = format(parsed, "MMMM do, yyyy 'at' h:mm a");
      }

      const bookingResult = {
        status: 'SUCCESS',
        message: 'Appointment booked successfully.',
        details: { ...args, displayDate: formattedDate },
      };

      // Set booking success state for toasts or active UI widgets
      setLastBooking(bookingResult.details);

      try {
        const toolResponseContent: Content = {
          role: 'user', // In @google/genai, function responses are provided as part of a 'user' role content
          parts: [{
            functionResponse: {
              id: functionCall.id,
              name: functionCall.name,
              response: bookingResult
            }
          }]
        };

        const config = getAIConfig();
        const response = await ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: [...currentHistory, toolResponseContent],
          config
        });
        
        return { response, toolContent: toolResponseContent };
      } catch (err) {
        console.error("Error in handleToolCall:", err);
        throw err;
      }
    }
    return null;
  };

  const sendMessage = async (userInput: string) => {
    if (!userInput.trim() || isLoading) return;

    setIsLoading(true);
    setError(null);

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: userInput,
    };
    
    const newUserContent: Content = {
      role: 'user',
      parts: [{ text: userInput }]
    };

    setMessages((prev) => [...prev, userMessage]);
    const currentHistory = [...history, newUserContent];

    try {
      const config = getAIConfig();
      let response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: currentHistory,
        config
      });

      let updatedHistory = [...currentHistory];
      
      // Save the model's response (which might be a function call)
      if (response.candidates?.[0]?.content) {
        updatedHistory.push(response.candidates[0].content);
      }

      if (response.functionCalls && response.functionCalls.length > 0) {
        const toolResult = await handleToolCall(response.functionCalls[0], updatedHistory);
        if (toolResult) {
            response = toolResult.response;
            updatedHistory.push(toolResult.toolContent);
            if (response.candidates?.[0]?.content) {
                updatedHistory.push(response.candidates[0].content);
            }
        }
      }

      const modelResponseText = response.text?.trim();
      if (modelResponseText) {
          const modelMessage: Message = {
            id: `model-${Date.now()}`,
            role: 'model',
            text: modelResponseText,
          };
          setMessages((prev) => [...prev, modelMessage]);
      }
      
      setHistory(updatedHistory);
    } catch (e: any) {
      console.error("Error sending message:", e);
      setError("Failed to get a response from the AI. Check connection.");
    } finally {
      setIsLoading(false);
    }
  };

  return { messages, isLoading, error, sendMessage, lastBooking, clearLastBooking, resetChat };
};
