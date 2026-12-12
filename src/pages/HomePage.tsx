import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CircleCheck, Sprout } from 'lucide-react';
import { LEVEL_LABELS, allWords, poolFor } from '../data/vocab';
import { buildDailyQueue } from '../lib/queue';
import { todayKey } from '../lib/dateKey';
import { activeWrongBook, useLearning } from '../store/learning';
import { BookArt, KeysArt, StarArt, StreakArt } from '../components/StudyArt';

export default function HomePage() {
  const { state } = useLearning();
  const { records, meta, settings } = state;

  const todayLog = state.logs.find((l) => l.date === todayKey());
  /** 今日已完成的新词数（旧日志无此字段按 0） */
  const learnedToday = todayLog?.newWordsLearned ?? 0;
  const dailyNew = settings.dailyNewWords;

  const queue = useMemo(
    () =>
      buildDailyQueue({
        allVocab: allWords(),
        levelVocab: poolFor(settings.currentLevel),
        records,
        cursor: meta.newWordCursor[settings.currentLevel],
        dailyNew: settings.dailyNewWords,
      }),
    [records, meta.newWordCursor, settings.currentLevel, settings.dailyNewWords],
  );

  const wrongCount = useMemo(() => activeWrongBook(state).length, [state]);

  const hasReview = queue.dueWords.length > 0;
  const hasNew = queue.newWords.length > 0;
  const nextPath = hasReview ? '/review' : hasNew ? '/practice' : wrongCount > 0 ? '/wrong' : '/stats';
  const nextLabel = hasReview ? '复习一下' : hasNew ? '开始练习' : wrongCount > 0 ? '打开错题本' : '看看我的进步';

  const activities = [
    {
      kind: 'new', title: '学新词', to: hasNew ? '/practice' : null,
      description: !hasNew ? '新词都练过一遍啦' : learnedToday > 0 ? `今天已学 ${learnedToday} 个新词` : '听发音，练拼写',
      action: learnedToday >= dailyNew && hasNew ? '再来一组' : '去练习',
    },
    {
      kind: 'review', title: '复习一下', to: hasReview ? '/review' : null,
      description: hasReview ? `有 ${queue.dueWords.length} 个单词等你复习` : '回顾学过的单词',
      action: '去复习',
    },
    {
      kind: 'wrong', title: '错题本', to: '/wrong',
      description: wrongCount ? `有 ${wrongCount} 个单词需要巩固` : '暂时没有错词',
      action: '打开错题本',
    },
  ] as const;

  return (
    <main className="site-width home">
      <section className="daily-panel" aria-labelledby="daily-heading">
        <div className="meadow">
          <div className="daily-copy">
            <span className="vocab-label">
              <BookOpen size={17} />{hasReview ? '今日复习' : `${LEVEL_LABELS[settings.currentLevel]} 词库`}
            </span>
            <h1 id="daily-heading">{hasReview ? '和老朋友见个面吧！' : hasNew ? '一起练几个单词吧！' : '今天的任务完成啦！'}</h1>
            <p>
              {hasReview ? `有 ${queue.dueWords.length} 个单词等你复习，慢慢来。`
                : hasNew ? `这一组有 ${queue.newWords.length} 个新词，听一听，再动手试试。`
                : wrongCount > 0 ? '还可以把需要巩固的单词再练一练。' : '休息一下，看看自己的练习记录吧。'}
            </p>
            <Link to={nextPath} className="start-link bg-primary">{nextLabel}<ArrowRight size={21} /></Link>
          </div>
        </div>
        <dl className="daily-numbers">
          <div><dt><StreakArt />连续打卡</dt><dd>{meta.streakDays}<span>天</span></dd></div>
          <div><dt><StarArt />累计星星</dt><dd>{meta.totalStars}<span>颗</span></dd></div>
          <div><dt><KeysArt />今天已练</dt><dd>{todayLog?.wordsTyped ?? 0}<span>词</span></dd></div>
        </dl>
      </section>

      <section aria-labelledby="activities">
        <h2 id="activities"><Sprout aria-hidden="true" />更多练习</h2>
        <div className="activity-grid">
          {activities.map(({ kind, title, to, description, action }) => {
            const className = `activity activity-${kind}`;
            const content = <>
              <div>
                <h3>{title}</h3>
                <p>{description}</p>
                <span className="activity-action">
                  {to ? <>{action}<ArrowRight size={17} /></> : <><CircleCheck size={17} />{kind === 'new' ? '已学完' : '无需复习'}</>}
                </span>
              </div>
              <BookArt kind={kind} />
            </>;
            return to
              ? <Link key={kind} to={to} className={className}>{content}</Link>
              : <div key={kind} className={className}>{content}</div>;
          })}
        </div>
      </section>
    </main>
  );
}
