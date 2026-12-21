import {clipWindow} from '../../episode/Clip';
import {ease, kf} from '../../engine/stop';
import {penAt} from '../../episode/PenHand';
import {HELLO_W} from './Hello';

// 03과 04가 함께 쓰는 값: 영상 틀 자리, 손 자리, 펜 박자

export const CLIP = {x: 960, y: 470, w: 1500, ratio: 0.46};
export const WIN = clipWindow(CLIP.w, CLIP.ratio);
/** 영상 창 아래 가장자리 (세계 y) */
export const WB = CLIP.y + WIN.y + WIN.h;
/** 손 배율 */
export const HS = 1.0;
/** 펜 끝 y: 창 아래 가장자리에서 아래로 (글자 키 160 + 틀 두께만큼) */
export const TIP_Y = WB + 233;
/** 글씨 시작 x와 끝 x */
export const X0 = 514;
export const X_END = X0 + HELLO_W;

export const BEAT = 0.23;
/** AI 글자 첫 박자 (H) */
export const BEAT0 = 29.1;
export const T_WRITE0 = 24.4;
export const T_WRITE1 = 31.6;

export const tipX = (t: number) => kf(t, [[T_WRITE0, X0], [T_WRITE1, X_END]], ease.lin);
const phase = (t: number) => (((t - BEAT0) / BEAT) % 1 + 1) % 1;
export const dipAt = (t: number) => 0.15 + 0.85 * (0.5 + 0.5 * Math.cos(2 * Math.PI * phase(t)));
export const leanAt = (t: number) => 0.6 * Math.sin((2 * Math.PI * t) / 0.46) + 0.4 * Math.sin((2 * Math.PI * t) / 0.92 + 1);
export {penAt};
