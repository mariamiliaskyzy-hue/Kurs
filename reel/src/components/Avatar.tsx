import React from 'react';

/**
 * Reusable flat 2D avatar of Symbat (dark brown low bun, face-framing wavy strands,
 * center part, winged liner, pearl earring). White outline via SVG filter.
 *
 * Props are plain numbers, so it can be driven from any Remotion composition.
 */
export type AvatarProps = {
  size?: number;          // rendered width in px (height = size * 1.2)
  mouthOpen?: number;     // 0..1  (lip-sync amplitude)
  blink?: number;         // 0 = open, 1 = closed
  tilt?: number;          // head tilt in degrees
  look?: number;          // -1..1 iris horizontal offset
  smile?: number;         // 0..1
  wave?: number | null;   // arm angle in degrees, null = no raised arm
  cup?: boolean;          // holding a tea cup
  outline?: number;       // white outline width
  sweater?: string;
  id?: string;            // unique id (needed when several avatars share a page)
};

const SKIN = '#f3c4a2';
const SKIN_SH = '#e3a985';
const HAIR = '#2e1d17';
const HAIR_2 = '#4a2e22';
const HAIR_HI = '#7a4a33';
const LIP = '#c7756c';
const LIP_DK = '#a85a54';

export const Avatar: React.FC<AvatarProps> = ({
  size = 400, mouthOpen = 0, blink = 0, tilt = 0, look = 0, smile = 0.7,
  wave = null, cup = false, outline = 6, sweater = '#ff8a6b', id = 'av',
}) => {
  const o = Math.max(0, Math.min(1, mouthOpen));
  const eyeScale = 1 - 0.92 * Math.max(0, Math.min(1, blink));
  const lx = look * 4;
  const gap = 2 + o * 20;          // lip opening
  const mw = 34 + o * 4 - o * 6;   // half mouth width
  const sm = 4 + 6 * smile;            // corner lift
  const fid = `${id}-outline`;

  const Eye = ({cx, flip}: {cx: number; flip: 1 | -1}) => (
    <g transform={`translate(${cx} 205) scale(${flip} ${eyeScale}) translate(${-cx} -205)`}>
      <path d={`M${cx - 22} 206 Q${cx} 188 ${cx + 22} 204 Q${cx} 218 ${cx - 22} 206Z`} fill="#fff" />
      <clipPath id={`${id}-eye-${cx}`}>
        <path d={`M${cx - 22} 206 Q${cx} 188 ${cx + 22} 204 Q${cx} 218 ${cx - 22} 206Z`} />
      </clipPath>
      <g clipPath={`url(#${id}-eye-${cx})`}>
        <circle cx={cx + lx * flip} cy={204} r={11} fill="#5a341f" />
        <circle cx={cx + lx * flip} cy={204} r={6} fill="#1b0f0a" />
        <circle cx={cx + lx * flip + 4} cy={200} r={3} fill="#fff" />
      </g>
      {/* upper lid + winged liner */}
      <path d={`M${cx - 24} 207 Q${cx} 184 ${cx + 23} 202 L${cx + 34} 194 L${cx + 22} 207`} fill="none" stroke="#1d120d" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M${cx + 14} 193 l5 -5 M${cx + 20} 198 l6 -4`} stroke="#1d120d" strokeWidth={2.5} strokeLinecap="round" />
    </g>
  );

  return (
    <svg width={size} height={size * 1.2} viewBox="0 0 400 480" style={{overflow: 'visible'}}>
      <defs>
        <filter id={fid} x="-20%" y="-20%" width="140%" height="140%">
          <feMorphology in="SourceAlpha" operator="dilate" radius={outline} result="d" />
          <feFlood floodColor="#ffffff" />
          <feComposite in2="d" operator="in" result="o" />
          <feMerge><feMergeNode in="o" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <g filter={`url(#${fid})`}>
        {/* ---- body ---- */}
        <path d="M40 480 C45 410 90 372 150 360 L250 360 C310 372 355 410 360 480Z" fill={sweater} />
        <path d="M150 360 C165 392 235 392 250 360" fill="none" stroke="#e8674a" strokeWidth={6} />
        <path d="M120 430 q10 30 0 50 M280 430 q-10 30 0 50" stroke="#e8674a" strokeWidth={4} fill="none" opacity={0.6} />
        {/* neck */}
        <path d="M170 290 L172 360 C185 378 215 378 228 360 L230 290Z" fill={SKIN_SH} />

        {/* ---- head ---- */}
        <g transform={`rotate(${tilt} 200 300)`}>
          {/* hair back mass + bun */}
          <path d="M98 200 C90 120 140 68 205 68 C275 68 320 120 314 200 C318 240 320 270 300 292 C260 300 140 300 110 280 C96 260 96 230 98 200Z" fill={HAIR} />
          <ellipse cx={312} cy={262} rx={52} ry={56} fill={HAIR_2} />
          <path d="M285 230 q30 -15 52 10 M282 262 q35 -12 58 12 M290 290 q28 -4 44 12" stroke={HAIR_HI} strokeWidth={4} fill="none" strokeLinecap="round" />

          {/* ear + pearl earring */}
          <ellipse cx={292} cy={222} rx={14} ry={22} fill={SKIN_SH} />
          <circle cx={296} cy={258} r={15} fill="#d9a441" />
          <circle cx={296} cy={258} r={11.5} fill="#f8f3ec" />
          <circle cx={292} cy={254} r={4} fill="#fff" />

          {/* face */}
          <path d="M106 190 C104 120 150 92 200 92 C252 92 296 120 294 190 C292 250 268 300 200 312 C132 300 108 250 106 190Z" fill={SKIN} />
          {/* cheek light & blush */}
          <ellipse cx={146} cy={244} rx={22} ry={13} fill="#ff9a8a" opacity={0.45} />
          <ellipse cx={256} cy={244} rx={22} ry={13} fill="#ff9a8a" opacity={0.45} />
          <ellipse cx={258} cy={232} rx={10} ry={6} fill="#fff" opacity={0.35} />

          {/* brows */}
          <path d="M134 174 Q158 160 184 170" stroke="#3a241b" strokeWidth={7} fill="none" strokeLinecap="round" />
          <path d="M216 170 Q244 160 268 174" stroke="#3a241b" strokeWidth={7} fill="none" strokeLinecap="round" />

          <Eye cx={160} flip={1} />
          <Eye cx={242} flip={1} />

          {/* nose */}
          <path d="M196 220 Q192 244 190 250 Q200 258 212 250" stroke={SKIN_SH} strokeWidth={4} fill="none" strokeLinecap="round" />

          {/* mouth */}
          <g transform="translate(200 276)">
            {o > 0.05 && (
              <path d={`M${-mw} ${-sm} Q0 ${-4} ${mw} ${-sm} Q0 ${gap + 6} ${-mw} ${-sm}Z`} fill="#6b2328" />
            )}
            {o > 0.3 && <path d={`M${-mw * 0.7} ${-3} Q0 ${2} ${mw * 0.7} ${-3} L${mw * 0.6} 2 Q0 6 ${-mw * 0.6} 2Z`} fill="#fff" />}
            {/* upper lip */}
            <path d={`M${-mw} ${-sm} Q${-mw / 2} ${-12} -4 ${-9} Q0 ${-7} 4 ${-9} Q${mw / 2} ${-12} ${mw} ${-sm} Q0 ${-2} ${-mw} ${-sm}Z`} fill={LIP} />
            {/* lower lip */}
            <path d={`M${-mw + 4} ${-sm + 1 + (o > 0.05 ? gap * 0.3 : 0)} Q0 ${gap + 14} ${mw - 4} ${-sm + 1 + (o > 0.05 ? gap * 0.3 : 0)} Q0 ${gap + 2} ${-mw + 4} ${-sm + 1}Z`} fill={LIP_DK} />
          </g>

          {/* hair front: center part + face-framing panels */}
          <path d="M200 86 C160 86 112 110 104 190 C102 214 104 238 110 262 C118 222 128 170 160 132 C178 112 196 100 200 96Z" fill={HAIR} />
          <path d="M200 86 C240 86 290 108 298 170 C300 190 298 200 296 206 C286 168 266 130 236 114 C220 104 206 98 200 96Z" fill={HAIR} />
          <path d="M150 120 C134 140 122 170 118 210 M250 112 C268 126 282 146 290 172" stroke={HAIR_HI} strokeWidth={4} fill="none" strokeLinecap="round" />
          {/* long wavy strands */}
          <path d="M112 230 C96 270 118 300 100 336 C86 364 108 392 96 420" stroke={HAIR_2} strokeWidth={12} fill="none" strokeLinecap="round" />
          <path d="M112 230 C100 270 120 300 104 336" stroke={HAIR_HI} strokeWidth={3} fill="none" strokeLinecap="round" />
          <path d="M282 300 C300 330 280 360 302 392 C318 414 300 438 312 460" stroke={HAIR_2} strokeWidth={11} fill="none" strokeLinecap="round" />
        </g>

        {/* raised arm (wave) */}
        {wave !== null && (
          <g transform={`rotate(${wave} 96 410)`}>
            <path d="M70 420 C52 360 36 300 26 250 L66 238 C76 290 96 350 122 400Z" fill={sweater} />
            <ellipse cx={44} cy={226} rx={24} ry={28} fill={SKIN} />
            <path d="M28 212 q-6 -18 2 -24 M40 204 q-2 -22 8 -26 M54 206 q2 -20 12 -20" stroke={SKIN} strokeWidth={10} strokeLinecap="round" fill="none" />
          </g>
        )}

        {/* tea cup in hand */}
        {cup && (
          <g transform="translate(250 360)">
            <path d="M0 20 L70 20 L64 96 Q35 106 6 96Z" fill="#fdf6ee" />
            <path d="M68 36 q30 4 22 30 q-6 16 -26 14" stroke="#fdf6ee" strokeWidth={9} fill="none" />
            <path d="M4 40 L66 40" stroke={'#ff6b5b'} strokeWidth={6} />
            <path d="M12 56 h48 M16 70 h40" stroke={'#f5c542'} strokeWidth={4} strokeDasharray="6 6" />
            <ellipse cx={35} cy={20} rx={35} ry={8} fill="#a0522d" />
            <ellipse cx={-6} cy={70} rx={26} ry={22} fill={SKIN} />
            <path d="M-18 56 h26 M-20 70 h28 M-16 84 h24" stroke={SKIN_SH} strokeWidth={3} strokeLinecap="round" />
          </g>
        )}
      </g>
    </svg>
  );
};
