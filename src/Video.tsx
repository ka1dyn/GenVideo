import React from 'react';
import {AbsoluteFill, Html5Audio, staticFile, useCurrentFrame} from 'remotion';
import {ensureFonts} from './engine/fonts';
import {Cut, Overlays, Stage} from './engine/paper';
import {roughRect} from './engine/rough';
import {SectionCtx, type SectionInfo} from './engine/section';
import {FPS, STEP, StopCtx, drop, ease, prog, useT} from './engine/stop';
import {EPISODE} from './generated/episode';
import {SCENES} from './generated/sections';
import {NARRATION, SECTIONS, SUBS} from './generated/timeline';
import {SectionTag} from './SectionTag';
import {Subtitles} from './Subtitles';
import {BASE_BG, C, FONTS} from './tokens';
import type {SceneDef, SectionTiming} from './types';

/**
 * 프레임 (main 소유, 잠금). 섹션 에이전트는 장면만 만들고, 아래는 모든 섹션에 똑같이 적용된다.
 * - 섹션 전환: 새 섹션 종이가 오른쪽에서 밀려 들어온다 (섹션 시작부터 SECTION_SLIDE초)
 * - 섹션 태그: 왼쪽 위 (episode.md 섹션 표)
 * - 섹션 기본 배경: <Stage>의 bg를 생략하면 깔림 (episode.md 섹션 표)
 * - 자막, 필름 마감(Overlays), 내레이션
 * 오프닝이 생기면 여기서 첫 섹션 앞에 붙인다 (pipeline.json padding.lead_in으로 자리 확보).
 */

/** 섹션이 바뀔 때 새 종이가 밀려 들어오는 시간(초) */
export const SECTION_SLIDE = 0.4;
/** 장면 안에서 enter: 'slide'로 들어오는 시간(초) */
export const SCENE_SLIDE = 0.27;

const INFO: SectionInfo[] = (() => {
  let n = 0;
  return SECTIONS.map((s) => {
    const e = EPISODE[s.id];
    const tag = e?.tag ?? '';
    if (tag) n++;
    return {id: s.id, bg: e?.bg ?? BASE_BG, tag, n: tag ? n : 0, dur: s.dur};
  });
})();

/** 종이 밀어 넣기: 오른쪽에서 몇 포즈에 걸쳐 들어오며, 들어오는 종이 왼쪽 가장자리에 그림자 */
const Slide: React.FC<{p: number; children: React.ReactNode}> = ({p, children}) =>
  p >= 1 ? (
    <AbsoluteFill>{children}</AbsoluteFill>
  ) : (
    <AbsoluteFill
      style={{
        transform: `translateX(${(1 - p) * 1990}px) rotate(${(1 - p) * 2.2}deg)`,
        transformOrigin: '0% 100%',
        boxShadow: '-34px 8px 60px rgba(0,0,0,0.55)',
      }}
    >
      {children}
    </AbsoluteFill>
  );

const SceneWrap: React.FC<{scene: SceneDef}> = ({scene}) => {
  const {t} = useT();
  const Comp = scene.C;
  const p = scene.enter === 'slide' ? prog(t, scene.a, scene.a + SCENE_SLIDE, ease.o) : 1;
  return (
    <Slide p={p}>
      <Comp />
    </Slide>
  );
};

/** 장면이 없는 구간: 실수가 바로 보이도록 빨간 빗금 */
const Gap: React.FC<{id: string; t: number}> = ({id, t}) => (
  <AbsoluteFill style={{background: 'repeating-linear-gradient(45deg, #3a0d0d 0 40px, #5a1414 40px 80px)'}}>
    <div style={{margin: 'auto', color: '#fff', fontFamily: FONTS.subtitle, fontWeight: 800, fontSize: 56}}>
      장면 없음 · {id} {t.toFixed(2)}초
    </div>
  </AbsoluteFill>
);

/** 지금 보여 줄 장면들. 밀어 넣기로 들어오는 장면 아래에는 바로 앞 장면을 계속 깐다. */
const activeScenes = (scenes: SceneDef[], t: number): SceneDef[] => {
  const on = scenes.filter((sc) => t >= sc.a && t < sc.b);
  const under: SceneDef[] = [];
  for (const sc of on) {
    if (sc.enter !== 'slide' || t >= sc.a + SCENE_SLIDE) continue;
    const prev = scenes.find((p) => p !== sc && !on.includes(p) && sc.a - 1 / FPS >= p.a && sc.a - 1 / FPS < p.b);
    if (prev && !under.includes(prev)) under.push(prev);
  }
  return [...under, ...on];
};

/**
 * 섹션 하나를 섹션 기준 시간으로 그린다 (장면 + 태그).
 * freeze: 다음 섹션 종이가 덮는 동안, 섹션 끝 모습에서 멈춰 둔다.
 */
const SectionLayer: React.FC<{s: SectionTiming; info: SectionInfo; first: boolean; gf: number; freeze?: boolean}> = ({s, info, first, gf, freeze}) => {
  const idx = Math.floor(gf / STEP);
  const end = s.dur - 1 / FPS;
  const t = freeze ? Math.min((idx * STEP) / FPS - s.a, end) : (idx * STEP) / FPS - s.a;
  const ft = freeze ? Math.min(gf / FPS - s.a, end) : gf / FPS - s.a;
  const scenes = activeScenes(SCENES[s.id] ?? [], t);
  return (
    <SectionCtx.Provider value={info}>
      <StopCtx.Provider value={{f: Math.round(ft * FPS), idx, t, ft}}>
        {scenes.length ? scenes.map((sc) => <SceneWrap key={sc.id} scene={sc} />) : <Gap id={s.id} t={t} />}
        <SectionTag n={info.n} text={info.tag} t0={first ? 0.3 : SECTION_SLIDE + 0.15} seed={s.id} />
      </StopCtx.Provider>
    </SectionCtx.Provider>
  );
};

/** 자막은 종이와 함께 움직이지 않는다 (지금 섹션 것만) */
const SubtitleLayer: React.FC<{s: SectionTiming; gf: number}> = ({s, gf}) => {
  const idx = Math.floor(gf / STEP);
  const ft = gf / FPS - s.a;
  return (
    <StopCtx.Provider value={{f: Math.round(ft * FPS), idx, t: (idx * STEP) / FPS - s.a, ft}}>
      <Subtitles cues={SUBS[s.id] ?? []} />
    </StopCtx.Provider>
  );
};

/** 에피소드가 없을 때(main 브랜치) 엔진이 동작하는지 보여 주는 화면 */
const EmptyState: React.FC = () => {
  const {t} = useT();
  const card = drop(t, 0.3);
  const tag = drop(t, 0.9);
  return (
    <Stage bg="cream">
      <Cut x={960} y={500 + card.dy} s={card.s} z={card.z} o={card.o} seed="empty-card">
        <path d={roughRect(-480, -170, 960, 340, 18, 'empty-card')} fill={C.white} />
        <text x={0} y={-10} textAnchor="middle" fontFamily={FONTS.label} fontSize={120} fill={C.ink}>
          NO EPISODE
        </text>
        <text x={0} y={80} textAnchor="middle" fontFamily={FONTS.subtitle} fontWeight={700} fontSize={40} fill={C.ink}>
          npm run new -- &lt;id&gt; 로 에피소드를 시작하세요
        </text>
      </Cut>
      <Cut x={1360} y={330 + tag.dy} r={8} s={tag.s} z={tag.z} o={tag.o} seed="empty-tag">
        <path d={roughRect(-120, -45, 240, 90, 10, 'empty-tag')} fill={C.red} />
        <text x={0} y={22} textAnchor="middle" fontFamily={FONTS.stamp} fontSize={56} fill={C.white}>
          MAIN
        </text>
      </Cut>
    </Stage>
  );
};

/**
 * 영상 전체. `only`를 주면 그 섹션부터 미리 본다 (Section-<id> 컴포지션, 시작에 앞 섹션 위로 밀려 들어옴).
 * mute: 내레이션 없이 (확인용 시트).
 */
export const Video: React.FC<{only?: string; mute?: boolean}> = ({only, mute}) => {
  ensureFonts();
  const start = only ? (SECTIONS.find((s) => s.id === only)?.a ?? 0) : 0;
  const startFrame = Math.round(start * FPS);
  const gf = useCurrentFrame() + startFrame;
  const idx = Math.floor(gf / STEP);
  const T = (idx * STEP) / FPS;
  let i = 0;
  for (let k = 0; k < SECTIONS.length; k++) if (SECTIONS[k].a <= T + 1e-6) i = k;
  const cur = SECTIONS[i];
  const p = i > 0 ? prog(T, cur.a, cur.a + SECTION_SLIDE, ease.o) : 1;
  return (
    <AbsoluteFill style={{background: '#141418'}}>
      {SECTIONS.length === 0 ? (
        <StopCtx.Provider value={{f: gf, idx, t: T, ft: gf / FPS}}>
          <EmptyState />
        </StopCtx.Provider>
      ) : (
        <>
          {p < 1 ? <SectionLayer s={SECTIONS[i - 1]} info={INFO[i - 1]} first={i - 1 === 0} gf={gf} freeze /> : null}
          <Slide p={p}>
            <SectionLayer s={cur} info={INFO[i]} first={i === 0} gf={gf} />
          </Slide>
          <SubtitleLayer s={cur} gf={gf} />
        </>
      )}
      <Overlays idx={idx} />
      {NARRATION && !mute ? <Html5Audio src={staticFile(NARRATION)} trimBefore={startFrame} /> : null}
    </AbsoluteFill>
  );
};
