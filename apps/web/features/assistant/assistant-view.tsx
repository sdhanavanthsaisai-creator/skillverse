'use client';

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import Link from 'next/link';
import { AlertTriangle, Compass, RefreshCw, Send, Sparkles, Square, UserRound } from 'lucide-react';
import { CAREER_MAP, SKILL_MAP, cn, profileKnownSkillIds } from '@skillverse/shared';
import { Badge } from '@/components/ui/badge';
import { Button, ButtonLink } from '@/components/ui/button';
import { Card, CardLabel, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/misc';
import { Spinner } from '@/components/ui/spinner';
import { usePlayerStore } from '@/stores/player-store';
import { useUiStore } from '@/stores/ui-store';
import { MessageBubble } from './message-bubble';
import { useCareerChat, type ChatStatus } from './use-career-chat';

const SUGGESTED_PROMPTS = [
  'What should I learn to become an AI engineer?',
  'Which skills am I missing?',
  'Create a Java DSA learning roadmap.',
  'Help me prepare for a 20 LPA software engineering role.',
  'Explain hash maps with a simple example.',
];

const STATUS_LABEL: Record<ChatStatus, string> = {
  idle: 'Ready',
  thinking: 'Thinking',
  streaming: 'Writing',
  error: 'Needs attention',
};

export function AssistantView() {
  const hydrated = useUiStore((state) => state.hydrated);
  const profile = usePlayerStore((state) => state.profile);
  const pushToast = useUiStore((state) => state.pushToast);
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const { messages, status, error, busy, sendMessage, stop, clear } = useCareerChat(profile);

  useEffect(() => {
    const node = scrollRef.current;
    if (!node) return;
    node.scrollTo({ top: node.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    const text = input.trim();
    if (!text) return;
    setInput('');
    void sendMessage(text);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  };

  const askPrompt = (prompt: string) => {
    if (busy) return;
    void sendMessage(prompt);
  };

  const clearChat = () => {
    if (busy) stop();
    clear();
    pushToast({
      tone: 'info',
      title: 'Chat cleared',
      description: 'Start a new conversation any time.',
    });
  };

  const career = profile ? CAREER_MAP[profile.careerGoalId] : undefined;
  const knownSkills = profileKnownSkillIds(profile);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="AI Career Assistant"
        title="Your personal career mentor."
        description="Ask about skills, roadmaps, projects or interview prep. Answers come from the backend AI service with your profile as context."
        actions={
          messages.length > 0 ? (
            <Button variant="outline" size="sm" onClick={clearChat}>
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              New chat
            </Button>
          ) : undefined
        }
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Card className="flex min-h-[620px] flex-col p-0">
          {/* Chat header */}
          <div className="border-line/70 flex items-center justify-between gap-3 border-b px-4 py-3.5 sm:px-5">
            <div className="flex items-center gap-3">
              <span className="border-secondary/35 bg-secondary/10 text-secondary relative grid h-9 w-9 place-items-center rounded-xl border">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                {busy ? (
                  <span
                    className="animate-pulse-ring bg-secondary/25 absolute inset-0 rounded-xl"
                    aria-hidden="true"
                  />
                ) : null}
              </span>
              <div>
                <p className="text-ink text-sm font-bold">SkillVerse AI Mentor</p>
                <p className="text-muted text-[11px]">Gemini + your learning profile</p>
              </div>
            </div>
            <Badge tone={status === 'error' ? 'danger' : busy ? 'secondary' : 'success'}>
              {STATUS_LABEL[status]}
            </Badge>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 space-y-5 overflow-y-auto px-4 py-5 sm:px-5"
            aria-live="polite"
            aria-label="Chat messages"
          >
            {messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center gap-4 py-6 text-center">
                <span className="border-primary/35 bg-primary/15 text-primary-soft grid h-14 w-14 place-items-center rounded-2xl border">
                  <Sparkles className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-ink text-lg font-bold">Ask your career mentor anything.</h2>
                  <p className="text-muted mx-auto mt-1.5 max-w-md text-sm leading-relaxed">
                    Get a personalized skill plan, check your gaps, or turn a goal into a roadmap.
                    Pick a starter question or type your own.
                  </p>
                </div>
                <div className="grid w-full max-w-xl gap-2 sm:grid-cols-2">
                  {SUGGESTED_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => askPrompt(prompt)}
                      className="border-line bg-surface-2/50 text-ink hover:border-primary/50 hover:bg-surface-2 rounded-xl border px-3.5 py-3 text-left text-sm transition"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((message) => <MessageBubble key={message.id} message={message} />)
            )}
          </div>

          {error ? (
            <div
              role="alert"
              className="border-danger/40 bg-danger/10 text-danger mx-4 mb-2 flex items-start justify-between gap-3 rounded-xl border px-3.5 py-3 text-sm sm:mx-5"
            >
              <span className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                {error}
              </span>
              {messages.length > 0 && !busy ? (
                <button
                  type="button"
                  onClick={() => {
                    const lastUser = [...messages]
                      .reverse()
                      .find((message) => message.role === 'user');
                    if (lastUser) {
                      clear();
                      void sendMessage(lastUser.content);
                    }
                  }}
                  className="shrink-0 text-xs font-semibold underline"
                >
                  Retry
                </button>
              ) : null}
            </div>
          ) : null}

          {/* Composer */}
          <form onSubmit={submit} className="border-line/70 border-t p-3.5 sm:p-4">
            {messages.length > 0 && !busy ? (
              <div className="no-scrollbar mb-3 flex gap-2 overflow-x-auto pb-1">
                {SUGGESTED_PROMPTS.slice(1, 4).map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => askPrompt(prompt)}
                    className="border-line bg-bg/50 text-muted hover:border-primary/45 hover:text-ink shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-medium transition"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            ) : null}

            <div className="flex items-end gap-2">
              <label htmlFor="chat-input" className="sr-only">
                Message the AI career mentor
              </label>
              <textarea
                id="chat-input"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleKeyDown}
                rows={2}
                maxLength={1500}
                placeholder="Ask about skills, roadmaps, projects or interviews..."
                disabled={busy}
                className="border-line bg-bg/70 text-ink placeholder:text-muted/60 focus:border-primary/70 focus:ring-primary/25 min-h-[52px] flex-1 resize-none rounded-xl border px-3.5 py-3 text-sm transition focus:outline-none focus:ring-2 disabled:opacity-60"
              />
              {busy ? (
                <Button
                  variant="outline"
                  onClick={stop}
                  className="h-[52px] shrink-0"
                  aria-label="Stop generating"
                >
                  <Square className="h-4 w-4" aria-hidden="true" />
                  Stop
                </Button>
              ) : (
                <Button type="submit" disabled={!input.trim()} className="h-[52px] shrink-0">
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Send
                </Button>
              )}
            </div>
            <p className="text-muted mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px]">
              <span>Enter sends, Shift + Enter adds a line.</span>
              {busy ? <Spinner className="h-3 w-3" label="Streaming answer..." /> : null}
            </p>
          </form>
        </Card>

        {/* Sidebar context */}
        <div className="space-y-4">
          <Card>
            <CardLabel>Mentor context</CardLabel>
            {hydrated && profile ? (
              <>
                <div className="mt-3 flex items-center gap-3">
                  <span className="border-line bg-surface-2 text-muted grid h-10 w-10 place-items-center rounded-xl border">
                    <UserRound className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <CardTitle className="truncate">{profile.fullName || 'Player'}</CardTitle>
                    <p className="text-muted truncate text-xs">
                      {career ? career.title : profile.careerGoalId}
                    </p>
                  </div>
                </div>
                <dl className="mt-4 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted">Goal salary</dt>
                    <dd className="text-ink font-semibold">{profile.salaryAmbitionLpa} LPA</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted">Known skills</dt>
                    <dd className="text-ink font-semibold">{knownSkills.length}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted">Daily time</dt>
                    <dd className="text-ink font-semibold">
                      {profile.preferences.dailyMinutes} min
                    </dd>
                  </div>
                </dl>
                {knownSkills.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {knownSkills.slice(0, 6).map((skillId) => (
                      <span
                        key={skillId}
                        className="border-line bg-bg/50 text-muted rounded-full border px-2.5 py-1 text-[11px]"
                      >
                        {SKILL_MAP[skillId]?.name ?? skillId}
                      </span>
                    ))}
                  </div>
                ) : null}
                <Link
                  href="/onboarding"
                  className="text-secondary mt-4 inline-flex text-xs font-semibold hover:underline"
                >
                  Update my profile →
                </Link>
              </>
            ) : (
              <>
                <p className="text-muted mt-2 text-sm leading-relaxed">
                  The mentor does not know your skills yet. Finish onboarding so answers match your
                  goal, level and time budget.
                </p>
                <ButtonLink href="/onboarding" size="sm" className="mt-3">
                  <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                  Start onboarding
                </ButtonLink>
              </>
            )}
          </Card>

          <Card>
            <CardLabel>How answers work</CardLabel>
            <ul className="text-muted mt-3 space-y-2.5 text-xs leading-relaxed">
              <li>
                Your message goes to the server route{' '}
                <code className="text-secondary">/api/ai/chat</code>. The Gemini key never reaches
                the browser.
              </li>
              <li>
                Answers stream back with typing animation. Skill cards and career analysis come from
                the same backend response.
              </li>
              <li>
                Source links appear when the server enables Google Search grounding (
                <code className="text-secondary">GEMINI_GROUNDING=true</code>).
              </li>
            </ul>
          </Card>

          <Card className={cn('border-primary/30 bg-primary/[0.06]')}>
            <CardTitle>Turn advice into XP</CardTitle>
            <p className="text-muted mt-2 text-sm leading-relaxed">
              Open your roadmap, then enter a world and finish the mission for your next skill.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <ButtonLink href="/roadmap" size="sm">
                Open roadmap
              </ButtonLink>
              <ButtonLink href="/world" size="sm" variant="outline">
                Enter world
              </ButtonLink>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
