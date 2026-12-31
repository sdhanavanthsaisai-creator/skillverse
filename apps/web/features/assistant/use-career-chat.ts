'use client';

import { useCallback, useRef, useState } from 'react';
import type { StudentProfile } from '@skillverse/shared';
import { streamCareerChat } from '@/services/ai.service';
import { usePlayerStore } from '@/stores/player-store';
import type { ChatMessage, ChatMeta, ChatTurn } from '@/types/api';

export type ChatStatus = 'idle' | 'thinking' | 'streaming' | 'error';

function makeId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Career chat state: sends the conversation to /api/ai/chat, consumes the SSE
 * stream and reveals the answer with a typewriter effect.
 */
export function useCareerChat(profile: StudentProfile | null) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState<ChatStatus>('idle');
  const [error, setError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const bufferRef = useRef('');
  const metaRef = useRef<ChatMeta | null>(null);
  const doneRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const activeIdRef = useRef<string | null>(null);

  const stopTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const clearActive = useCallback(() => {
    stopTimer();
    bufferRef.current = '';
    metaRef.current = null;
    doneRef.current = false;
    activeIdRef.current = null;
  }, [stopTimer]);

  const startReveal = useCallback(
    (assistantId: string) => {
      stopTimer();
      timerRef.current = window.setInterval(() => {
        if (bufferRef.current.length > 0) {
          const chunk = bufferRef.current.slice(0, 3);
          bufferRef.current = bufferRef.current.slice(3);
          setMessages((list) =>
            list.map((message) =>
              message.id === assistantId
                ? { ...message, content: message.content + chunk }
                : message,
            ),
          );
          return;
        }
        if (doneRef.current) {
          const finalMeta = metaRef.current;
          stopTimer();
          setMessages((list) =>
            list.map((message) =>
              message.id === assistantId
                ? { ...message, meta: finalMeta ?? message.meta, pending: false }
                : message,
            ),
          );
          activeIdRef.current = null;
          setStatus('idle');
          usePlayerStore.getState().recordChat();
        }
      }, 22);
    },
    [stopTimer],
  );

  const sendMessage = useCallback(
    async (raw: string) => {
      const text = raw.trim();
      if (!text || status === 'thinking' || status === 'streaming') return;

      setError(null);
      const userMessage: ChatMessage = {
        id: makeId(),
        role: 'user',
        content: text,
        createdAt: new Date().toISOString(),
      };
      const assistantId = makeId();
      const assistantMessage: ChatMessage = {
        id: assistantId,
        role: 'assistant',
        content: '',
        createdAt: new Date().toISOString(),
        pending: true,
      };

      const history: ChatTurn[] = [...messages, userMessage]
        .filter((message) => !message.error && message.content.trim().length > 0)
        .map((message) => ({ role: message.role, content: message.content }));

      bufferRef.current = '';
      metaRef.current = null;
      doneRef.current = false;
      activeIdRef.current = assistantId;
      setMessages((list) => [...list, userMessage, assistantMessage]);
      setStatus('thinking');

      const controller = new AbortController();
      abortRef.current = controller;
      let revealStarted = false;

      try {
        await streamCareerChat(
          { messages: history, profile },
          {
            onDelta: (delta) => {
              bufferRef.current += delta;
              if (!revealStarted) {
                revealStarted = true;
                setStatus('streaming');
                startReveal(assistantId);
              }
            },
            onMeta: (meta) => {
              metaRef.current = meta as ChatMeta;
            },
            onDone: () => {
              doneRef.current = true;
            },
          },
          controller.signal,
        );

        if (!revealStarted) {
          // Stream ended (or was stopped) before any text arrived.
          stopTimer();
          setMessages((list) =>
            list.filter((message) => !(message.id === assistantId && !message.content)),
          );
          if (activeIdRef.current === assistantId) {
            activeIdRef.current = null;
            setStatus('idle');
          }
        }
      } catch (caught) {
        stopTimer();
        const message =
          caught instanceof Error ? caught.message : 'The AI mentor could not answer. Try again.';
        setMessages((list) =>
          list.map((item) =>
            item.id === assistantId ? { ...item, pending: false, error: message } : item,
          ),
        );
        activeIdRef.current = null;
        setStatus('error');
        setError(message);
      }
    },
    [messages, profile, status, startReveal, stopTimer],
  );

  const stop = useCallback(() => {
    abortRef.current?.abort();
    const activeId = activeIdRef.current;
    stopTimer();
    if (activeId) {
      setMessages((list) =>
        list
          .filter((message) => !(message.id === activeId && !message.content && !message.error))
          .map((message) =>
            message.id === activeId
              ? { ...message, pending: false, meta: metaRef.current ?? message.meta }
              : message,
          ),
      );
    }
    clearActive();
    setStatus((current) => (current === 'error' ? current : 'idle'));
    if (activeId) usePlayerStore.getState().recordChat();
  }, [clearActive, stopTimer]);

  const clear = useCallback(() => {
    abortRef.current?.abort();
    clearActive();
    setMessages([]);
    setError(null);
    setStatus('idle');
  }, [clearActive]);

  const busy = status === 'thinking' || status === 'streaming';

  return { messages, status, error, busy, sendMessage, stop, clear };
}
