import React from 'react';
import {Img, staticFile} from 'remotion';
import {ensureFonts} from '../engine/fonts';
import {Overlays, Stage} from '../engine/paper';
import {StopCtx} from '../engine/stop';
import {BG, C, FONTS, type BgName} from '../tokens';

/** 시트 안에서 다른 배경을 깔 칸 (그 배경 위에서 어떻게 보이는지 확인) */
export type Panel = {bg: BgName; x: number; y: number; w: number; h: number};

const STILL = {f: 0, idx: 0, t: 0, ft: 0};

/**
 * 검수 시트 틀: 정지 화면(t = 0), 배경, 제목, 필름 마감.
 * 그림 컴포넌트 옆 <Name>.sheet.tsx에서 `export const <Name>Sheet` 로 내보내면 Sheet-<Name> 컴포지션이 된다
 * (섹션 폴더 안이면 Sheet-<섹션>-<Name>). 보기: npm run stills -- Sheet-<Name> 0
 */
export const Sheet: React.FC<{title: string; bg?: BgName; panels?: Panel[]; children: React.ReactNode}> = ({title, bg = 'cream', panels = [], children}) => {
  ensureFonts();
  return (
    <StopCtx.Provider value={STILL}>
      <Stage
        bg={bg}
        under={panels.map((p, i) => (
          <Img key={i} src={staticFile(BG[p.bg])} style={{position: 'absolute', left: p.x, top: p.y, width: p.w, height: p.h, objectFit: 'cover'}} />
        ))}
      >
        <text x={60} y={84} fontFamily={FONTS.subtitle} fontWeight={900} fontSize={46} fill={bg === 'dark' || bg === 'darkWide' ? C.paper : C.ink}>
          {title}
        </text>
        {children}
      </Stage>
      <Overlays idx={0} />
    </StopCtx.Provider>
  );
};

/** 시트 라벨 (가운데 정렬) */
export const Label: React.FC<{x: number; y: number; children: React.ReactNode; color?: string; size?: number}> = ({x, y, children, color = C.ink2, size = 22}) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={FONTS.subtitle} fontWeight={800} fontSize={size} fill={color}>
    {children}
  </text>
);
