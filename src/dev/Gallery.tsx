import type { ReactNode } from 'react';

import type { DecorationId, Health, StageId } from '../domain/types';
import { DeadPanel } from '../ui/home/DeadPanel';
import { type ButtonView, HomeLayout } from '../ui/home/HomeLayout';
import { AppleTree } from '../ui/scenes/AppleTree';
import { WindowsillScene } from '../ui/scenes/WindowsillScene';
import { YardScene } from '../ui/scenes/YardScene';
import { TabBar } from '../ui/TabBar';
import './gallery.css';

const STAGE_ITEMS: { stage: StageId; label: string; isPot: boolean }[] = [
  { stage: 'seed', label: '種子', isPot: true },
  { stage: 'sprout', label: '發芽', isPot: true },
  { stage: 'seedling', label: '小苗', isPot: true },
  { stage: 'sapling', label: '樹苗', isPot: true },
  { stage: 'young', label: '小樹', isPot: false },
  { stage: 'grown', label: '長大', isPot: false },
  { stage: 'blossom', label: '開花', isPot: false },
  { stage: 'fruit', label: '結果', isPot: false },
  { stage: 'harvest', label: '採果', isPot: false },
];

const HEALTH_ITEMS: { health: Health; label: string }[] = [
  { health: 'healthy', label: '健康' },
  { health: 'wilting', label: '枯萎（連續 3 天沒簽）' },
  { health: 'severe', label: '嚴重枯萎（連續 4 天沒簽）' },
];

const ALL_WINDOWSILL_DECORATIONS: DecorationId[] = ['stringLights', 'books', 'vase'];

const ALL_DECORATIONS: DecorationId[] = [...ALL_WINDOWSILL_DECORATIONS, 'swing', 'birdhouse', 'picnicMat', 'yardLights'];

const READY_BUTTON: ButtonView = { label: '💧 澆水簽到', disabled: false, variant: 'primary', note: '今天 10:00 前要澆水' };

const DONE_BUTTON: ButtonView = { label: '今天 08:42 已簽到 ✓', disabled: true, variant: 'done' };

const MISSED_BUTTON: ButtonView = { label: '💧 澆水簽到', disabled: true, variant: 'muted', note: '今天錯過了，明天 10:00 前再來' };

const REPLANT_BUTTON: ButtonView = { label: '重新種一顆種子', disabled: false, variant: 'primary' };

function TreeSvg({ stage, health, isPot }: { stage: StageId; health: Health; isPot: boolean }) {
  return (
    <svg viewBox={isPot ? '-50 -140 100 150' : '-80 -180 160 190'} className="gallery-tree">
      <ellipse cx="0" cy={isPot ? 2 : 4} rx={isPot ? 34 : 62} ry={isPot ? 5 : 9} fill={isPot ? '#ecd3b8' : 'var(--grass)'} />
      <AppleTree stage={stage} health={health} size={isPot ? 'pot' : 'yard'} />
    </svg>
  );
}

function Phone({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <figure className="gallery-phone-wrap">
      <div className="gallery-phone">
        <div className="app-shell">
          <div className="app-content">{children}</div>
          <TabBar active="home" onChange={() => {}} />
        </div>
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

function Section({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="gallery-section">
      <h2>{title}</h2>
      {note && <p className="gallery-note">{note}</p>}
      <div className="gallery-row">{children}</div>
    </section>
  );
}

function Card({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <figure className="gallery-card">
      {children}
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

const noop = () => {};

export function Gallery() {
  return (
    <main className="gallery">
      <h1>種蘋果．設計稿</h1>

      <Section title="1．蘋果樹的 9 個階段" note="前 4 個階段在窗台的陶盆裡，第 21 天移植到院子。">
        {STAGE_ITEMS.map(({ stage, label, isPot }) => (
          <Card key={stage} caption={label}>
            <TreeSvg stage={stage} health="healthy" isPot={isPot} />
          </Card>
        ))}
      </Section>

      <Section title="2．枯萎" note="連續 3 天沒簽到開始枯萎，第 4 天更嚴重，第 5 天死掉。">
        {HEALTH_ITEMS.map(({ health, label }) => (
          <Card key={`seedling-${health}`} caption={`小苗．${label}`}>
            <TreeSvg stage="seedling" health={health} isPot />
          </Card>
        ))}
        {HEALTH_ITEMS.map(({ health, label }) => (
          <Card key={`blossom-${health}`} caption={`開花．${label}`}>
            <TreeSvg stage="blossom" health={health} isPot={false} />
          </Card>
        ))}
        {HEALTH_ITEMS.map(({ health, label }) => (
          <Card key={`fruit-${health}`} caption={`結果．${label}`}>
            <TreeSvg stage="fruit" health={health} isPot={false} />
          </Card>
        ))}
      </Section>

      <Section title="3．窗台場景" note="窗台裝飾：第 3 天串燈、第 7 天一疊書、第 14 天小花瓶；解鎖後一直留著。">
        <Card caption="還沒有裝飾（小苗）">
          <WindowsillScene stage="seedling" health="healthy" decorations={[]} />
        </Card>
        <Card caption="裝飾全解鎖（樹苗）">
          <WindowsillScene stage="sapling" health="healthy" decorations={ALL_WINDOWSILL_DECORATIONS} />
        </Card>
      </Section>

      <Section title="4．院子場景" note="院子裝飾：第 30 天鞦韆、第 40 天鳥屋、採第 1 棵後野餐墊、採第 3 棵後院子串燈。">
        <Card caption="第 1 棵剛移植（小樹）">
          <YardScene current={{ stage: 'young', health: 'healthy' }} harvestedCount={0} decorations={ALL_WINDOWSILL_DECORATIONS} />
        </Card>
        <Card caption="第 2 棵開花、院子已有 1 棵">
          <YardScene
            current={{ stage: 'blossom', health: 'healthy' }}
            harvestedCount={1}
            decorations={['stringLights', 'books', 'vase', 'swing', 'birdhouse', 'picnicMat']}
          />
        </Card>
        <Card caption="第 7 棵結果、院子已有 6 棵、裝飾全解鎖">
          <YardScene current={{ stage: 'fruit', health: 'healthy' }} harvestedCount={6} decorations={ALL_DECORATIONS} />
        </Card>
      </Section>

      <Section title="5．首頁" note="手機寬度 375px。">
        <Phone caption="可以簽到">
          <HomeLayout
            greeting="早安 ☀️"
            dateLabel="12 月 2 日 週三"
            title="小蘋果 #1"
            scene={<WindowsillScene stage="seedling" health="healthy" decorations={['stringLights']} />}
            statusLine="第 8 天．小苗．連續 8 天"
            button={READY_BUTTON}
            onButton={noop}
          />
        </Phone>
        <Phone caption="已簽到">
          <HomeLayout
            greeting="早安 ☀️"
            dateLabel="12 月 2 日 週三"
            title="小蘋果 #1"
            scene={<WindowsillScene stage="seedling" health="healthy" decorations={['stringLights']} />}
            statusLine="第 9 天．小苗．連續 9 天"
            button={DONE_BUTTON}
            onButton={noop}
          />
        </Phone>
        <Phone caption="今天錯過了">
          <HomeLayout
            greeting="午安 🌤️"
            dateLabel="12 月 2 日 週三"
            title="小蘋果 #1"
            scene={<WindowsillScene stage="seedling" health="healthy" decorations={['stringLights']} />}
            statusLine="第 8 天．小苗．連續 8 天"
            button={MISSED_BUTTON}
            onButton={noop}
          />
        </Phone>
        <Phone caption="枯萎中">
          <HomeLayout
            greeting="早安 ☀️"
            dateLabel="12 月 5 日 週六"
            title="小蘋果 #1"
            warning="已經 3 天沒澆水了"
            scene={<WindowsillScene stage="seedling" health="wilting" decorations={['stringLights']} />}
            statusLine="第 8 天．小苗．連續 0 天"
            button={READY_BUTTON}
            onButton={noop}
          />
        </Phone>
        <Phone caption="死掉了">
          <HomeLayout
            greeting="晚安 🌙"
            dateLabel="12 月 7 日 週一"
            title="小蘋果 #1"
            scene={<DeadPanel treeName="小蘋果 #1" />}
            statusLine="第 8 天．小苗．連續 0 天"
            button={REPLANT_BUTTON}
            onButton={noop}
          />
        </Phone>
        <Phone caption="移植到院子之後">
          <HomeLayout
            greeting="早安 ☀️"
            dateLabel="1 月 12 日 週二"
            title="小蘋果 #3"
            scene={
              <YardScene
                current={{ stage: 'blossom', health: 'healthy' }}
                harvestedCount={2}
                decorations={['stringLights', 'books', 'vase', 'swing', 'birdhouse', 'picnicMat']}
              />
            }
            statusLine="第 42 天．開花．連續 42 天"
            button={READY_BUTTON}
            onButton={noop}
          />
        </Phone>
      </Section>
    </main>
  );
}
