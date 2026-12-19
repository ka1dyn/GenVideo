import React from 'react';
import {roughCircle, roughEllipse, roughPoly, roughRect, type Pt} from '../engine/rough';
import {C} from '../tokens';

// 삼각대 위 영상 카메라 (옆모습, 렌즈가 오른쪽). 몸통은 CAM_PIVOT을 축으로 기운다.

/** 몸통이 기우는 축 (삼각대 머리 위). tilt는 이 점을 중심으로 돈다 */
export const CAM_PIVOT = {x: 0, y: -276};
/** tilt 0일 때 렌즈 앞 유리 가운데. 기울인 뒤 위치는 camLens(tilt) */
export const CAM_LENS = {x: 170, y: -326};
/** tilt 0일 때 빨간 불 가운데. 기울인 뒤 위치는 camRec(tilt) */
export const CAM_REC = {x: 52, y: -388};

const turn = (p: {x: number; y: number}, tilt: number) => {
  const a = (-tilt * Math.PI) / 180;
  const dx = p.x - CAM_PIVOT.x;
  const dy = p.y - CAM_PIVOT.y;
  return {x: CAM_PIVOT.x + dx * Math.cos(a) - dy * Math.sin(a), y: CAM_PIVOT.y + dx * Math.sin(a) + dy * Math.cos(a)};
};
/** tilt(도)만큼 기울였을 때 렌즈 앞 유리 가운데 (시선, 찍히는 방향을 그을 때) */
export const camLens = (tilt: number) => turn(CAM_LENS, tilt);
/** tilt(도)만큼 기울였을 때 빨간 불 가운데 */
export const camRec = (tilt: number) => turn(CAM_REC, tilt);

const APEX: Pt = [0, -240];

/** 다리 하나: 꼭대기에서 발끝으로 가늘어지는 띠, 가운데 죔쇠, 고무 발 */
const Leg: React.FC<{foot: Pt; seed: string; fill: string; clamp: string}> = ({foot, seed, fill, clamp}) => {
  const [ax, ay] = APEX;
  const [fx, fy] = foot;
  const len = Math.hypot(fx - ax, fy - ay);
  const nx = -(fy - ay) / len;
  const ny = (fx - ax) / len;
  const w0 = 8;
  const w1 = 5;
  const at = (u: number, w: number, s: number): Pt => [ax + (fx - ax) * u + nx * w * s, ay + (fy - ay) * u + ny * w * s];
  const cu = 0.52;
  return (
    <g>
      <path d={roughPoly([at(0, w0, 1), at(1, w1, 1), at(1, w1, -1), at(0, w0, -1)], seed, 0.4, 14)} fill={fill} />
      <path d={roughPoly([at(cu - 0.035, 10, 1), at(cu + 0.035, 9, 1), at(cu + 0.035, 9, -1), at(cu - 0.035, 10, -1)], seed + 'c', 0.3)} fill={clamp} />
      <path d={roughPoly([at(0.95, 9, 1), at(1.0, 10, 1), at(1.0, 10, -1), at(0.95, 9, -1)], seed + 'f', 0.3)} fill={C.ink} />
    </g>
  );
};

/**
 * 삼각대 위에 올린 영상 카메라 (상표, 글자 없음). 옆에서 본 모습이고 렌즈가 화면 오른쪽을 향한다. 몸통 위 앞쪽에 빨간 녹화 불.
 * 기준점: 삼각대 발 가운데 바닥 (0, 0). 폭 약 300px(발 사이 230px, 렌즈 끝 x 172), 높이 약 420px. 좌표: CAM_PIVOT, CAM_LENS, CAM_REC, camLens(tilt), camRec(tilt).
 */
export const TripodCamera: React.FC<{
  /** 빨간 녹화 불 0..1. 0 꺼짐(어두운 알), 1 켜짐(밝은 빨강과 번짐). 사이 값은 밝기. 깜박임은 장면이 준다 */
  rec?: number;
  /** 몸통 기울기 (도). 양수면 렌즈가 위로, 음수면 아래로. CAM_PIVOT 둘레로 돈다. 까딱은 -8..8 안팎 */
  tilt?: number;
  /** 도형 seed. 같은 seed면 늘 같은 모양 */
  seed?: string;
}> = ({rec = 0, tilt = 0, seed = 'cam'}) => {
  const s = 'tc' + seed;
  const r = Math.max(0, Math.min(1, rec));
  const {x: px, y: py} = CAM_PIVOT;
  return (
    <g>
      {/* 뒤 다리 (어둡게, 안쪽) */}
      <Leg foot={[28, -4]} seed={s + 'lb'} fill={C.ink2} clamp={C.grayDark} />
      {/* 앞 두 다리 */}
      <Leg foot={[-118, 0]} seed={s + 'll'} fill={C.grayDark} clamp={C.gray} />
      <Leg foot={[118, 0]} seed={s + 'lr'} fill={C.grayDark} clamp={C.gray} />
      {/* 다리 모임과 가운데 기둥 */}
      <path d={roughRect(-22, -252, 44, 22, 5, s + 'hub', 0.4)} fill={C.ink} />
      <path d={roughRect(-8, -268, 16, 20, 2, s + 'col', 0.3)} fill={C.grayDark} />
      {/* 팬 손잡이: 머리에서 뒤로 비스듬히 내려가는 막대 */}
      <path d={roughPoly([[-14, -266], [-118, -222], [-114, -212], [-10, -256]], s + 'pan', 0.4)} fill={C.grayDark} filter="url(#sh1)" />
      <path d={roughRect(-132, -228, 26, 20, 7, s + 'pang', 0.3)} fill={C.ink} transform="rotate(-23 -119 -218)" filter="url(#sh1)" />
      {/* 기우는 카메라 */}
      <g transform={`rotate(${-tilt} ${px} ${py})`}>
        {/* 받침판 */}
        <path d={roughRect(-40, -282, 80, 12, 3, s + 'plate', 0.3)} fill={C.ink} />
        {/* 뒤 접안부 */}
        <path d={roughRect(-128, -362, 40, 36, 6, s + 'vf', 0.4)} fill={C.ink} filter="url(#sh1)" />
        {/* 위 손잡이 (구멍 뚫린 아치) */}
        <path
          d={roughPoly([[-66, -370], [-62, -402], [44, -402], [40, -370], [28, -370], [28, -390], [-50, -390], [-50, -370]], s + 'hd', 0.4)}
          fill={C.grayDark}
          filter="url(#sh1)"
        />
        {/* 몸통 */}
        <path d={roughRect(-98, -374, 182, 100, 10, s + 'body', 0.9)} fill={C.grayDark} />
        {/* 옆 판 (몸통을 입체로) */}
        <path d={roughRect(-82, -360, 96, 70, 6, s + 'side', 0.5)} fill={C.slate} filter="url(#sh1)" />
        {/* 렌즈 통 */}
        <path d={roughRect(78, -360, 66, 68, 6, s + 'barrel', 0.5)} fill={C.ink2} filter="url(#sh1)" />
        <path d={roughRect(100, -362, 12, 72, 2, s + 'ring', 0.3)} fill={C.grayDark} />
        {/* 렌즈 후드 (앞으로 벌어짐) */}
        <path d={roughPoly([[140, -358], [172, -372], [172, -280], [140, -294]], s + 'hood', 0.5)} fill={C.ink} filter="url(#sh1)" />
        <path d={roughPoly([[163, -368], [172, -372], [172, -280], [163, -284]], s + 'rim', 0.3)} fill={C.gray} />
        {/* 앞 유리 (옆에서 본 좁은 타원) */}
        <path d={roughEllipse(170, -326, 7, 40, s + 'glass', 0.4)} fill={C.blue} />
        <path d={roughEllipse(169, -342, 2.5, 12, s + 'glint', 0.2)} fill={C.white} />
        {/* 녹화 불: 받침, 꺼진 알, 켜진 알 */}
        <path d={roughRect(36, -386, 32, 12, 3, s + 'recb', 0.3)} fill={C.ink} />
        <path d={roughCircle(CAM_REC.x, CAM_REC.y, 11, s + 'recoff', 0.3)} fill={C.ink2} filter="url(#sh1)" />
        <path d={roughCircle(CAM_REC.x, CAM_REC.y, 6, s + 'reccore', 0.2)} fill={C.redDark} opacity={0.7} />
        {r > 0 ? (
          <g opacity={r}>
            <circle cx={CAM_REC.x} cy={CAM_REC.y} r={20} fill={C.red} opacity={0.55} filter="url(#glow)" />
            <path d={roughCircle(CAM_REC.x, CAM_REC.y, 11, s + 'recon', 0.3)} fill={C.red} filter="url(#sh1)" />
            <path d={roughCircle(CAM_REC.x - 3.5, CAM_REC.y - 3.5, 3.2, s + 'rech', 0.15)} fill={C.white} />
          </g>
        ) : null}
      </g>
    </g>
  );
};
