import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { ChartNoAxesColumn, House, Keyboard, NotebookPen, RotateCcw, Settings, Volume2, VolumeX } from 'lucide-react';
import { useLearning } from '../store/learning';
import { setSoundEnabled } from '../lib/sound';
import SettingsDialog from './SettingsDialog';
import ThemeSwitch from './ThemeSwitch';

const NAV_ITEMS = [
  { to: '/', label: '今日任务', icon: House },
  { to: '/practice', label: '练习', icon: Keyboard },
  { to: '/review', label: '复习', icon: RotateCcw },
  { to: '/wrong', label: '错题本', icon: NotebookPen },
  { to: '/stats', label: '我的进步', icon: ChartNoAxesColumn },
];

export default function TopNav() {
  const { state, dispatch } = useLearning();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { keySound } = state.settings;
  return <>
    <header className="site-header sticky top-0 z-20">
      <div className="site-width nav-layout">
        <Link to="/" className="brand">
          <img src="/favicon.svg" alt="" width="44" height="44" />
          单词打字
        </Link>
        <nav aria-label="主要导航">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'}>
              <Icon aria-hidden="true" size={18} />{label}
            </NavLink>
          ))}
        </nav>
        <div className="nav-tools" role="group" aria-label="页面工具">
          <button className="tool-button" aria-label="音效" aria-pressed={keySound} title={keySound ? '关闭音效' : '开启音效'}
            onClick={() => { setSoundEnabled(!keySound); dispatch({ type: 'SETTINGS', patch: { keySound: !keySound } }); }}>
            {keySound ? <Volume2 /> : <VolumeX />}
          </button>
          <ThemeSwitch />
          <button className="tool-button" aria-label="设置" title="设置" onClick={() => setSettingsOpen(true)}>
            <Settings />
          </button>
        </div>
      </div>
    </header>
    <SettingsDialog open={settingsOpen} onClose={() => setSettingsOpen(false)} />
  </>;
}
