import React from 'react';
import {AbsoluteFill, Html5Audio, staticFile, useCurrentFrame} from 'remotion';
import {ensureFonts} from './engine/fonts';
import {Cut, Overlays, Stage} from './engine/paper';
import {roughRect} from './engine/rough';
import {FPS, STEP, StopCtx, drop, ease, prog, useT} from './engine/stop';
import {SCENES} from './generated/sections';
import {NARRATION, SECTIONS, SUBS} from './generated/timeline';
import {Subtitles} from './Subtitles';
import {BG, C, FONTS} from './tokens';
import type {SceneDef, SectionTiming} from './types';

/** 종이 밀어 넣기 등장: 다음 장면이 앞 장면 위로 몇 포즈에 걸쳐 들어온다. */
const SceneWrap: React.FC<{scene: SceneDef}> = ({scene}) => {
  const {t} = useT();
  const Comp = scene.C;
  if (scene.enter === 'slide') {
    const p = prog(t, scene.a, scene.a + 0.27, ease.o);
    if (p < 1) {
      return (
        <AbsoluteFill
          style={{transform: `translateX(${(1 - p) * 2000}px) rotate(${(1 - p) * 2.5}deg)`, boxShadow: '-36px 10px 60px rgba(0,0,0,0.55)'}}
        >
          <Comp />
        </AbsoluteFill>
      );
    }
  }
  return (
    <AbsoluteFill>
      <Comp />
    </AbsoluteFill>
  );
};

/**
 * 섹션 하나를 섹션 기준 시간으로 그린다.
 * 전체 기준 프레임(gf)에서 섹션 시작(s.a)을 빼서 장면·자막에 넘긴다.
 */
const SectionLayer: React.FC<{s: SectionTiming; gf: number}> = ({s, gf}) => {
  const idx = Math.floor(gf / STEP);
  const f = gf - Math.round(s.a * FPS);
  const t = (idx * STEP) / FPS - s.a;
  const ft = gf / FPS - s.a;
  const active = (SCENES[s.id] ?? []).filter((sc) => t >= sc.a && t < sc.b);
  return (
    <StopCtx.Provider value={{f, idx, t, ft}}>
      {active.map((sc) => (
        <SceneWrap key={sc.id} scene={sc} />
      ))}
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
    <Stage bg={BG.cream}>
      <Cut x={960} y={500 + card.dy} s={card.s} z={card.z} o={card.o} seed="empty-card">
        <path d={roughRect(-480, -170, 960, 340, 18, 'empty-card')} fill={C.white} />
        <text x={0} y={-10} textAnchor="middle" fontFamily={FONTS.label} fontSize={120} fill={C.ink}>
          NO EPISODE
        </text>
        <text x={0} y={80} textAnchor="middle" fontFamily={FONTS.subtitle} fontWeight={700} fontSize={40} fill={C.ink}>
          scripts/new-episode.sh 로 에피소드를 시작하세요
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

/** 영상 전체. `only`를 주면 그 섹션만 미리 본다 (Section-<id> 컴포지션). */
export const Video: React.FC<{only?: string}> = ({only}) => {
  ensureFonts();
  const start = only ? (SECTIONS.find((s) => s.id === only)?.a ?? 0) : 0;
  const startFrame = Math.round(start * FPS);
  const gf = useCurrentFrame() + startFrame;
  const idx = Math.floor(gf / STEP);
  return (
    <AbsoluteFill style={{background: '#141418'}}>
      {SECTIONS.length === 0 ? (
        <StopCtx.Provider value={{f: gf, idx, t: (idx * STEP) / FPS, ft: gf / FPS}}>
          <EmptyState />
        </StopCtx.Provider>
      ) : (
        SECTIONS.map((s) => <SectionLayer key={s.id} s={s} gf={gf} />)
      )}
      <Overlays idx={idx} />
      {NARRATION ? <Html5Audio src={staticFile(NARRATION)} trimBefore={startFrame} /> : null}
    </AbsoluteFill>
  );
};
