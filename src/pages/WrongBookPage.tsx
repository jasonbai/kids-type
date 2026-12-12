import { Link } from 'react-router-dom';
import { useMemo, useState } from 'react';
import { NotebookPen } from 'lucide-react';
import { BookArt } from '../components/StudyArt';
import { wordByIdOrNull } from '../data/vocab';
import { buildItems } from '../lib/session-items';
import { activeWrongBook, useLearning } from '../store/learning';
import SessionRunner from '../components/SessionRunner';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import type { Word } from '../types';

const PRACTICE_LIMIT = 20;

/** 错题本：未移出的错词列表 + 专项练习（连对 2 次自动移出） */
export default function WrongBookPage() {
  const { state, dispatch } = useLearning();
  const mode = state.settings.practiceMode;
  const entries = activeWrongBook(state);
  const [practiceWords, setPracticeWords] = useState<Word[] | null>(null);

  const pickWords = () =>
    activeWrongBook(state)
      .map((e) => wordByIdOrNull(e.wordId))
      .filter((w): w is Word => Boolean(w))
      .slice(0, PRACTICE_LIMIT);

  // 引用稳定：store 更新不会重置会话
  const items = useMemo(
    () => (practiceWords ? buildItems(practiceWords, mode) : []),
    [practiceWords, mode],
  );

  if (practiceWords) {
    return (
      <SessionRunner
        title="巩固练习"
        badge="错题本"
        kind="wrong"
        items={items}
        mode={mode}
        onResult={(r) => dispatch({ type: 'RESULT', result: r })}
        onRebuild={() => setPracticeWords(pickWords())}
      />
    );
  }

  return (
    <main className="mx-auto w-full max-w-4xl space-y-4 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <NotebookPen className="size-6 text-primary" />
          错题本
        </h1>
        {entries.length > 0 && (
          <Button onClick={() => setPracticeWords(pickWords())}>
            开始专项练习（前 {Math.min(entries.length, PRACTICE_LIMIT)} 词）
          </Button>
        )}
      </div>

      {entries.length === 0 ? (
        <Card className="lesson-panel">
          <BookArt kind="wrong" />
          <p className="text-2xl font-bold">暂时没有需要加强的单词</p>
          <p className="text-muted-foreground">需要巩固的单词会出现在这里，慢慢练就好</p>
          <Link to="/" className="start-link bg-primary">回到今日任务</Link>
        </Card>
      ) : (
        <ul className="space-y-3">
          {entries.map((e) => {
            const w = wordByIdOrNull(e.wordId);
            return (
              <li key={e.wordId}>
                <Card className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4">
                  <div className="min-w-0 flex-1 break-words">
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono text-xl font-bold">{w?.word ?? e.wordId}</span>
                      <span className="text-sm text-muted-foreground">{w?.phonetic}</span>
                    </div>
                    <div className="mt-0.5 truncate text-sm text-muted-foreground">{w?.meaning}</div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {e.wrongLetters.map((l) => (
                      <span
                        key={l}
                        className="rounded-md bg-wrong/10 soft:bg-wrong-soft px-2 py-0.5 font-mono text-sm font-bold uppercase text-wrong"
                        title="常错字母"
                      >
                        {l}
                      </span>
                    ))}
                    <Badge variant="secondary">错 {e.wrongCount} 次</Badge>
                    <span className="rounded-md bg-review/10 soft:bg-review-soft px-2 py-0.5 text-sm font-medium text-review">
                      连对 {e.clearStreak}/2
                    </span>
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
