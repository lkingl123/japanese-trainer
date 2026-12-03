'use client';

import Link from 'next/link';
import { SessionResult as Result } from '@/lib/types';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import AudioButton from '@/components/ui/AudioButton';

interface SessionResultProps {
  result: Result;
  streak: number;
  isWeekTest: boolean;
  passed: boolean;
  /** Tomorrow is a practice day (no new verb). */
  practiceNext: boolean;
}

/**
 * End of a session. The verbs that were missed are the only thing worth
 * dwelling on, so they get the space — the score is a single line.
 */
export default function SessionResult({
  result,
  streak,
  isWeekTest,
  passed,
  practiceNext,
}: SessionResultProps) {
  const { totalQuestions, correctAnswers, missed } = result;
  const perfect = missed.length === 0;

  return (
    <div className="slide-up">
      <div className="text-center py-8">
        <span className="text-5xl block mb-3">{perfect ? '🎉' : passed ? '👍' : '💪'}</span>
        <h1 className="text-2xl font-bold mb-1">
          {isWeekTest ? 'Week complete' : 'Session complete'}
        </h1>
        <p className="text-text-secondary text-sm">
          {correctAnswers} of {totalQuestions} correct
          {streak > 0 && ` · 🔥 ${streak}`}
        </p>
        <p className={`mt-3 text-sm font-semibold ${passed ? 'text-success' : 'text-error'}`}>
          {passed
            ? 'Passed — new verb tomorrow'
            : practiceNext
              ? 'Under 8/10 — practice day tomorrow, same words, no new verb'
              : 'Under 8/10'}
        </p>
      </div>

      {missed.length > 0 && (
        <Card className="mb-4">
          <p className="text-sm font-semibold mb-1">Coming back tomorrow</p>
          <p className="text-xs text-text-secondary mb-3">
            {missed.length === 1 ? 'This one slipped' : `These ${missed.length} slipped`}
          </p>
          <ul className="space-y-2.5">
            {missed.map((verb) => (
              <li key={verb.id} className="flex items-center gap-3">
                <span className="px-2 py-1 rounded-md bg-error/10 text-error text-[10px] font-bold tracking-wider shrink-0">
                  {verb.sound}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{verb.masu}</p>
                  <p className="text-xs text-text-secondary truncate">
                    {verb.english}
                    {verb.hook ? ` — ${verb.hook}` : ''}
                  </p>
                </div>
                <AudioButton japanese={verb.japanese} size="sm" />
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Link href="/">
        <Button size="lg" className="w-full">
          Done
        </Button>
      </Link>
    </div>
  );
}
