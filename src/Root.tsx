import React from 'react';
import {Composition, Folder} from 'remotion';
import {FPS, H, W} from './engine/stop';
import {SECTIONS} from './generated/timeline';
import {CastSheet, FaceSheet, PoseSheet} from './sheets/CastSheets';
import {Contact, type ContactCell} from './sheets/Contact';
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
    <Folder name="Sheets">
      <Composition id="Sheet-Cast" component={CastSheet} durationInFrames={1} fps={FPS} width={W} height={H} />
      <Composition id="Sheet-Face" component={FaceSheet} durationInFrames={1} fps={FPS} width={W} height={H} />
      <Composition id="Sheet-Pose" component={PoseSheet} durationInFrames={1} fps={FPS} width={W} height={H} />
    </Folder>
    <Folder name="Tools">
      {/* npm run stills -- <섹션|main> --sheet / --scenes 가 inputProps로 칸을 채운다.
          Freeze한 프레임이 컴포지션 길이로 잘리므로 길이는 영상 전체와 같게 둔다. */}
      <Composition
        id="Contact"
        component={Contact}
        defaultProps={{target: 'main', cells: [] as ContactCell[]}}
        durationInFrames={frames(totalSec)}
        fps={FPS}
        width={W}
        height={H}
      />
    </Folder>
  </>
);
