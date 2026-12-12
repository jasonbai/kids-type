import { useMemo } from 'react';
import { ChartNoAxesColumn, Clock3, Target } from 'lucide-react';
import { BookArt, KeysArt, StarArt, StreakArt } from '../components/StudyArt';
import { KET_WORDS, PET_WORDS } from '../data/vocab';
import { todayKey } from '../lib/dateKey';
import {
  calcAccuracy,
  calendarGridKeys,
  formatDuration,
  lastNDayKeys,
  shortDateLabel,
} from '../lib/stats';
import { isDue } from '../lib/srs';
import { useLearning } from '../store/learning';
import { Card } from '../components/ui/card';

export default function StatsPage() {
  const { state } = useLearning();
  const { records, logs, meta } = state;

  const today = todayKey();

  const totals = useMemo(() => {
    const wordsTyped = logs.reduce((a, l) => a + l.wordsTyped, 0);
    const correct = logs.reduce((a, l) => a + l.correctCount, 0);
    const wrong = logs.reduce((a, l) => a + l.wrongCount, 0);
    const seconds = logs.reduce((a, l) => a + l.totalSeconds, 0);
    return { wordsTyped, accuracy: calcAccuracy(correct, wrong), wrong, seconds };
  }, [logs]);

  const week = useMemo(() => {
    const byDate = new Map(logs.map((l) => [l.date, l]));
    const days = lastNDayKeys(7).map((key) => ({
      key,
      words: byDate.get(key)?.wordsTyped ?? 0,
    }));
    return { days, max: Math.max(1, ...days.map((d) => d.words)) };
  }, [logs]);

  const calendar = useMemo(() => {
    const done = new Set(logs.filter((l) => l.wordsTyped > 0).map((l) => l.date));
    return calendarGridKeys(4).map((key) => ({ key, done: done.has(key), future: key > today }));
  }, [logs, today]);

  const mastery = useMemo(() => {
    const all = Object.values(records);
    const status = {
      due: all.filter((r) => isDue(r, today)).length,
      learning: all.filter((r) => !isDue(r, today) && r.reps === 1).length,
      strong: all.filter((r) => !isDue(r, today) && r.reps >= 2).length,
    };
    return {
      KET: { learned: KET_WORDS.filter((w) => records[w.id]).length, total: KET_WORDS.length },
      PET: { learned: PET_WORDS.filter((w) => records[w.id]).length, total: PET_WORDS.length },
      status,
      learnedTotal: all.length,
    };
  }, [records, today]);

  return (
    <main className="site-width space-y-5 py-8">
      <h1 className="flex items-center gap-2 text-2xl font-bold">
        <ChartNoAxesColumn className="size-6 text-primary" />
        我的进步
      </h1>

      <section aria-label="练习总览" className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
        {[
          { icon: <KeysArt />, label: '累计练习', value: `${totals.wordsTyped} 词` },
          { icon: <Clock3 className="text-target" />, label: '总用时', value: formatDuration(totals.seconds) },
          { icon: <Target className="text-wrong" />, label: '平均准确率', value: totals.wordsTyped ? `${totals.accuracy}%` : '—' },
          { icon: <StarArt />, label: '累计星星', value: `${meta.totalStars} 颗` },
        ].map(({ icon, label, value }) => (
          <Card key={label} className="flex flex-col items-center justify-center gap-2 p-4 text-center sm:flex-row sm:gap-4 sm:text-left">
            <span className="shrink-0 [&_svg]:size-8">{icon}</span>
            <div>
              <div className="text-sm font-medium text-muted-foreground">{label}</div>
              <div className="mt-1 text-xl font-bold lg:text-2xl">{value}</div>
            </div>
          </Card>
        ))}
      </section>

      <div className="grid gap-5 md:grid-cols-2">
        {/* 打卡日历 */}
        <Card className="p-4 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">近 4 周打卡</h2>
            <span className="inline-flex items-center gap-1 rounded-md bg-warn/10 soft:bg-warn-soft px-2.5 py-1 text-sm font-bold text-warn">
              <span className="[&_svg]:size-5"><StreakArt /></span>
              连续 {meta.streakDays} 天
            </span>
          </div>
          <div className="mt-4 grid grid-cols-7 gap-2">
            {['一', '二', '三', '四', '五', '六', '日'].map((d) => (
              <div key={d} className="text-center text-sm font-medium text-muted-foreground">
                {d}
              </div>
            ))}
            {calendar.map((c) => (
              <div
                key={c.key}
                title={c.key}
                className={[
                  'flex h-10 items-center justify-center rounded-md text-sm',
                  c.future
                    ? 'opacity-0'
                    : c.done
                      ? 'bg-primary font-bold text-primary-foreground'
                      : 'bg-muted/60 text-muted-foreground',
                  c.key === today ? 'ring-2 ring-target ring-offset-1 ring-offset-card' : '',
                ].join(' ')}
              >
                {Number(c.key.slice(-2))}
              </div>
            ))}
          </div>
        </Card>

        {/* 近 7 天柱状图 */}
        <Card className="p-4 sm:p-6">
          <h2 className="text-lg font-semibold">近 7 天练习词数</h2>
          <div className="relative mt-4 flex h-[212px] items-end gap-1 sm:gap-3">
            {week.days.every(day => !day.words) && (
              <div className="absolute inset-x-0 top-3 flex flex-col items-center gap-2 text-center text-sm text-muted-foreground [&_.book-art]:w-24">
                <BookArt kind="new" />
                <p>{totals.wordsTyped ? '近 7 天还没有练习记录' : '练习后显示准确率和练习记录'}</p>
              </div>
            )}
            {week.days.map((d) => {
              const isToday = d.key === today;
              return (
                <div key={d.key} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                  <span className="text-sm font-bold text-muted-foreground">{d.words || ''}</span>
                  <div
                    title={`${d.key}：${d.words} 词`}
                    className={[
                      'w-full max-w-9 rounded-t-lg transition-all',
                      d.words === 0 ? 'bg-muted' : isToday ? 'bg-primary' : 'bg-primary/55',
                    ].join(' ')}
                    style={{ height: d.words ? `${(d.words / week.max) * 75}%` : '3px' }}
                  />
                  <span className={`whitespace-nowrap text-xs sm:text-sm ${isToday ? 'font-bold text-target' : 'text-muted-foreground'}`}>
                    {shortDateLabel(d.key)}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
      {/* 词库练习进度 */}
      <Card className="p-4 sm:p-6">
        <h2 className="text-lg font-semibold">词库练习进度</h2>
        <div className="mt-4 space-y-4">
          {(['KET', 'PET'] as const).map((lv) => {
            const { learned, total } = mastery[lv];
            const pct = (learned / total) * 100;
            const progressLabel = pct > 0 && pct < 1 ? '不足 1%' : `${Math.floor(pct)}%`;
            return (
              <div key={lv}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="font-medium">{lv} 词库</span>
                  <span className="tabular-nums text-muted-foreground">
                    {learned} / {total}（{progressLabel}）
                  </span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-500"
                    style={{ width: `${pct}%`, minWidth: learned ? 2 : 0 }}
                  />
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-5 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-lg bg-wrong/5 soft:bg-wrong-soft px-2 py-3">
            <div className="text-sm font-medium text-muted-foreground">待复习</div>
            <div className="mt-0.5 text-xl font-bold text-wrong">{mastery.status.due}</div>
          </div>
          <div className="rounded-lg bg-target/5 soft:bg-target-soft px-2 py-3">
            <div className="text-sm font-medium text-muted-foreground">学习中</div>
            <div className="mt-0.5 text-xl font-bold text-target">{mastery.status.learning}</div>
          </div>
          <div className="rounded-lg bg-correct/5 soft:bg-correct-soft px-2 py-3">
            <div className="text-sm font-medium text-muted-foreground">巩固中</div>
            <div className="mt-0.5 text-xl font-bold text-correct">{mastery.status.strong}</div>
          </div>
        </div>
      </Card>
    </main>
  );
}
