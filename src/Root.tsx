import React from 'react';
import {Composition, Folder} from 'remotion';
import {FPS, H, W} from './engine/stop';
import {SECTIONS} from './generated/timeline';
import {Video} from './Video';

const frames = (sec: number) => Math.max(1, Math.round(sec * FPS));
const last = SECTIONS[SECTIONS.length - 1];
/** 에피소드가 없으면(main) 엔진 확인용 5초 */
const totalSec = last ? last.a + last.dur : 5;

export const Root: React.FC = () => (
  <>
    <Composition id="Main" component={Video} durationInFrames={frames(totalSec)} fps={FPS} width={W} height={H} />
    {SECTIONS.length > 0 ? (
      <Folder name="Sections">
        {SECTIONS.map((s) => (
          <Composition
            key={s.id}
            id={`Section-${s.id}`}
            component={Video}
            defaultProps={{only: s.id}}
            durationInFrames={frames(s.dur)}
            fps={FPS}
            width={W}
            height={H}
          />
        ))}
      </Folder>
    ) : null}
  </>
);
