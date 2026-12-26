import React, { useState, useEffect, memo } from 'react';
import { Clock } from 'lucide-react';
import { formatTime } from '../utils/quiz.js';

const QuizTimer = memo(function QuizTimer({ sessionKey, elapsedRef }) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    setSeconds(0);
    if (elapsedRef) elapsedRef.current = 0;

    const timer = setInterval(() => {
      setSeconds((prev) => {
        const next = prev + 1;
        if (elapsedRef) elapsedRef.current = next;
        return next;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [sessionKey, elapsedRef]);

  return (
    <div className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 dark:bg-[#222730] dark:text-zinc-300">
      <Clock className="w-3.5 h-3.5 text-sky-500" />
      <span>{formatTime(seconds)}</span>
    </div>
  );
});

export default QuizTimer;
