'use client';

import { AlertTriangle, Sparkles, User } from 'lucide-react';
import { cn, formatRelativeDay } from '@skillverse/shared';
import type { ChatMessage } from '@/types/api';
import { CareerAnalysisCard, SkillRecommendationCards, SourceCitations } from './ai-meta-cards';
import { RichText } from './rich-text';

function TypingDots() {
  return (
    <span className="inline-flex items-center gap-1.5" aria-label="AI mentor is thinking">
      <span className="text-muted text-xs">Thinking</span>
      {[0, 1, 2].map((dot) => (
        <span
          key={dot}
          className="bg-secondary h-1.5 w-1.5 animate-bounce rounded-full"
          style={{ animationDelay: `${dot * 0.15}s` }}
        />
      ))}
    </span>
  );
}

export function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user';

  return (
    <article className={cn('flex gap-3', isUser && 'flex-row-reverse')}>
      <span
        className={cn(
          'grid h-8 w-8 shrink-0 place-items-center rounded-xl border',
          isUser
            ? 'border-line bg-surface-2 text-muted'
            : 'border-secondary/35 bg-secondary/10 text-secondary',
        )}
        aria-hidden="true"
      >
        {isUser ? <User className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
      </span>

      <div
        className={cn('min-w-0 max-w-[92%] sm:max-w-[85%]', isUser && 'flex flex-col items-end')}
      >
        <div className="text-muted mb-1 flex items-center gap-2 px-1 text-[11px]">
          <span className="text-ink/80 font-semibold">{isUser ? 'You' : 'SkillVerse AI'}</span>
          <span>{formatRelativeDay(message.createdAt)}</span>
        </div>

        <div
          className={cn(
            'rounded-2xl border px-4 py-3',
            isUser
              ? 'border-primary/35 bg-primary/15 text-ink rounded-tr-sm'
              : 'border-line bg-surface/90 w-full rounded-tl-sm',
          )}
        >
          {isUser ? (
            <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</p>
          ) : message.error ? (
            <p className="text-danger flex items-start gap-2 text-sm leading-relaxed">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              {message.error}
            </p>
          ) : message.content ? (
            <>
              <RichText content={message.content} />
              {message.pending ? (
                <span
                  className="animate-blink bg-secondary ml-0.5 inline-block h-4 w-1.5 translate-y-0.5"
                  aria-hidden="true"
                />
              ) : null}
            </>
          ) : (
            <TypingDots />
          )}

          {!isUser && !message.pending && !message.error && message.meta ? (
            <div className="border-line/70 mt-3 space-y-1 border-t pt-3">
              {message.meta.careerAnalysis ? (
                <CareerAnalysisCard analysis={message.meta.careerAnalysis} />
              ) : null}
              <SkillRecommendationCards skills={message.meta.skills} />
              <SourceCitations citations={message.meta.citations} />
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
}
