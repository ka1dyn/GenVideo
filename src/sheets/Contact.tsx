import React from 'react';
import {AbsoluteFill, Freeze} from 'remotion';
import {FPS, H, W} from '../engine/stop';
import {FONTS} from '../tokens';
import {Video} from '../Video';

/** 한 칸: target 기준 초와 아래 라벨 */
export type ContactCell = {t: number; label: string};
export type ContactProps = {target: string; cells: ContactCell[]};

/**
 * 여러 순간을 한 장에 모은 확인용 시트 (npm run stills -- <섹션|main> --sheet / --scenes).
 * target: 섹션 id(섹션 기준 초) 또는 'main'(영상 전체 기준 초). 한 장에 12칸까지.
 */
export const Contact: React.FC<ContactProps> = ({target, cells}) => {
  const n = Math.max(1, cells.length);
  const cols = n <= 1 ? 1 : n <= 4 ? 2 : n <= 9 ? 3 : 4;
  const rows = Math.ceil(n / cols);
  const gap = 16;
  const lab = 40;
  const cw = Math.min((W - gap * (cols + 1)) / cols, ((H - gap * (rows + 1)) / rows - lab) * (W / H));
  const ch = cw * (H / W);
  const x0 = (W - (cols * cw + (cols - 1) * gap)) / 2;
  const y0 = (H - (rows * (ch + lab) + (rows - 1) * gap)) / 2;
  const only = target === 'main' ? undefined : target;
  return (
    <AbsoluteFill style={{background: '#202024'}}>
      {cells.map((c, i) => (
        <div
          key={i}
          style={{position: 'absolute', left: x0 + (i % cols) * (cw + gap), top: y0 + Math.floor(i / cols) * (ch + lab + gap), width: cw, height: ch + lab}}
        >
          <div style={{position: 'absolute', left: 0, top: 0, width: cw, height: ch, overflow: 'hidden'}}>
            <div style={{position: 'relative', width: W, height: H, transform: `scale(${cw / W})`, transformOrigin: '0 0'}}>
              <Freeze frame={Math.max(0, Math.round(c.t * FPS))}>
                <Video only={only} mute />
              </Freeze>
            </div>
          </div>
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: ch,
              width: cw,
              height: lab,
              lineHeight: `${lab}px`,
              textAlign: 'center',
              color: '#ececec',
              fontFamily: FONTS.subtitle,
              fontWeight: 700,
              fontSize: 24,
            }}
          >
            {c.label}
          </div>
        </div>
      ))}
    </AbsoluteFill>
  );
};
