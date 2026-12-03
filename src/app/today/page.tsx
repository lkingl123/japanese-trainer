'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { UserProgress, DailySession, SessionResult as Result } from '@/lib/types';
import {
  getProgress,
  loadProgressWithSync,
  completeSession,
  getTodayString,
  markVerbKnown,
} from '@/lib/storage';
import { buildDailySession, advanceProgress, passedSession } from '@/lib/session';
import VerbLearn from '@/components/verbs/VerbLearn';
import PracticeRefresh from '@/components/verbs/PracticeRefresh';
import VerbQuiz from '@/components/verbs/VerbQuiz';
import SessionResult from '@/components/verbs/SessionResult';
import Button from '@/components/ui/Button';

type Stage = 'loading' | 'refresh' | 'learn' | 'quiz' | 'done' | 'already-done';

export default function TodayPage() {
  const [stage, setStage] = useState<Stage>('loading');
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [session, setSession] = useState<DailySession | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [streak, setStreak] = useState(0);
  const [practiceNext, setPracticeNext] = useState(false);

  useEffect(() => {
    loadProgressWithSync().then((p) => {
      setProgress(p);
      setStreak(p.currentStreak);

      if (p.lastSessionDate === getTodayString()) {
        setStage('already-done');
        return;
      }

      const s = buildDailySession(p, getTodayString());
      setSession(s);
      // A practice day re-reads the words first; the week-test day has no new
      // verb, so it goes straight to the quiz.
      setStage(s.isPractice ? 'refresh' : s.newVerb ? 'learn' : 'quiz');
    });
  }, []);

  /**
   * "I already know this": drop the verb from the syllabus and pull the next
   * one into today's slot.
   *
   * The day is deliberately not consumed. Skipping re-packs the weeks, so the
   * same day index now points at the next unknown verb — the learner reaches
   * something new in this sitting rather than being sent away until tomorrow.
   */
  async function handleAlreadyKnow() {
    if (!session?.newVerb) return;

    const updated = markVerbKnown(session.newVerb.id);
    setProgress(updated);

    const next = buildDailySession(updated, getTodayString());
    setSession(next);
    setStage(next.newVerb ? 'learn' : 'quiz');
  }

  async function handleQuizComplete(r: Result) {
    setResult(r);
    setStage('done');
    // Advance from the stored progress rather than the copy captured when the
    // page mounted, so the day counter cannot be computed from a stale value.
    // completeSession itself ignores a second call on the same day.
    const latest = await getProgress();
    // Stamp the day the session was built for, so crossing midnight mid-session
    // does not consume tomorrow without teaching its verb.
    // Under 8/10 holds the next verb back: tomorrow is a practice day.
    const score = { correct: r.correctAnswers, total: r.totalQuestions };
    const updated = await completeSession(advanceProgress(latest, score), session?.date);
    setStreak(updated.currentStreak);
    setPracticeNext(updated.practicePending === true);
  }

  if (stage === 'loading') {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-3xl gentle-pulse">🌸</div>
      </div>
    );
  }

  if (stage === 'already-done') {
    return (
      <div className="px-4 pt-6">
        <div className="text-center py-10">
          <span className="text-5xl block mb-4">✅</span>
          <h1 className="text-2xl font-bold mb-2">Done for today</h1>
          <p className="text-text-secondary text-sm">
            {progress?.practicePending ? 'Practice again tomorrow' : 'Next verb tomorrow'}
            {streak > 0 ? ` · 🔥 ${streak}` : ''}
          </p>
        </div>
        <Link href="/">
          <Button size="lg" className="w-full">Back home</Button>
        </Link>
      </div>
    );
  }

  if (!session || !progress) return null;

  return (
    <div className="px-4 pt-6">
      {/* A way out mid-session. Answers already given are saved, so leaving
          loses only the rest of today's questions. */}
      {stage !== 'done' && (
        <Link
          href="/"
          className="inline-flex items-center gap-1 -ml-1 mb-3 px-2 py-1 text-sm text-text-secondary hover:text-text rounded-lg"
        >
          ← Exit
        </Link>
      )}

      {stage === 'refresh' && (
        <PracticeRefresh
          verbs={[
            ...new Map(
              session.questions
                .filter((q) => q.source !== 'past-week')
                .map((q) => [q.verb.id, q.verb])
            ).values(),
          ]}
          onContinue={() => setStage('quiz')}
        />
      )}

      {stage === 'learn' && session.newVerb && (
        <VerbLearn
          verb={session.newVerb}
          onContinue={() => setStage('quiz')}
          onAlreadyKnow={handleAlreadyKnow}
        />
      )}

      {stage === 'quiz' && (
        <>
          {session.isWeekTest && (
            <h1 className="mb-4 text-center text-xl font-bold">
              Week {progress.weekIndex + 1} test
            </h1>
          )}
          <VerbQuiz
            questions={session.questions}
            weekIndex={progress.weekIndex}
            newVerb={session.newVerb}
            onComplete={handleQuizComplete}
          />
        </>
      )}

      {stage === 'done' && result && (
        <SessionResult
          result={result}
          streak={streak}
          isWeekTest={session.isWeekTest}
          passed={passedSession(result.correctAnswers, result.totalQuestions)}
          practiceNext={practiceNext}
        />
      )}
    </div>
  );
}
