'use client';

import { Verb } from '@/lib/types';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import AudioButton from '@/components/ui/AudioButton';

interface PracticeRefreshProps {
  verbs: Verb[];
  onContinue: () => void;
}

/**
 * Start of a practice day. Yesterday missed the 8/10 bar, so before the quiz
 * the words being retested are shown again, hooks and all, to re-read.
 */
export default function PracticeRefresh({ verbs, onContinue }: PracticeRefreshProps) {
  return (
    <div className="slide-up">
      <div className="text-center mb-5">
        <span className="text-4xl block mb-2">🔁</span>
        <h1 className="text-2xl font-bold mb-1">Practice day</h1>
        <p className="text-sm text-text-secondary">
          No new verb until you score 8/10. Read these again, then test yourself.
        </p>
      </div>

      <Card className="mb-6">
        <ul className="space-y-3">
          {verbs.map((verb) => (
            <li key={verb.id} className="flex items-start gap-3">
              <span className="mt-0.5 px-2 py-1 rounded-md bg-primary/10 text-primary text-[10px] font-bold tracking-wider shrink-0">
                {verb.sound}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">
                  {verb.masu} <span className="text-text-secondary font-normal">· {verb.english}</span>
                </p>
                {verb.hook && <p className="text-xs text-text-secondary mt-0.5">{verb.hook}</p>}
              </div>
              <AudioButton japanese={verb.japanese} size="sm" />
            </li>
          ))}
        </ul>
      </Card>

      <Button onClick={onContinue} size="lg" className="w-full">
        Start practice →
      </Button>
    </div>
  );
}
