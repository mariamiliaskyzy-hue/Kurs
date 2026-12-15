import React from 'react';
import {Img, staticFile} from 'remotion';
import meta from '../generated/avatar.json';

/**
 * Symbat's avatar = her original photo (public/avatar/symbat.png, background removed by
 * scripts/cutout.py; the face itself is not altered). White sticker outline via SVG filter.
 *
 * Lip-sync: at mouthOpen = 0 the photo is shown exactly as is. When > 0, the lower lip/chin
 * area is shifted down a few px and a dark mouth gap appears along the lip line.
 * All coordinates below are in ORIGINAL photo pixels (assets/symbat_photo.jpg, 1204×1280).
 */
export type AvatarProps = {
  size?: number;        // rendered width in px
  mouthOpen?: number;   // 0..1
  tilt?: number;        // head tilt, degrees
  body?: boolean;       // draw shoulders/top under the neck
  outline?: number;     // white outline radius (photo px)
  sweater?: string;
  id?: string;          // unique per instance on screen
};

// lip line: left corner → centre → right corner
const L = [430, 764], C = [525, 774], R = [625, 752];
const lipLine = `M${L[0]} ${L[1]} Q470 778 ${C[0]} ${C[1]} Q585 770 ${R[0]} ${R[1]}`;
const gap = (d: number) =>
  `${lipLine} Q585 ${770 + 1.3 * d} ${C[0]} ${C[1] + d} Q470 ${778 + 1.2 * d} ${L[0]} ${L[1]}Z`;

// viewBoxes (photo px)
const VB_BODY = {x: 60, y: 9, w: 1100, h: 1650};
const VB_FACE = {x: meta.ox, y: meta.oy, w: meta.w, h: meta.h};

export const Avatar: React.FC<AvatarProps> = ({size = 400, mouthOpen = 0, tilt = 0, body = true, outline = 9, sweater = '#ff8a6b', id = 'av'}) => {
  const o = Math.max(0, Math.min(1, mouthOpen));
  const d = o * 17;
  const vb = body ? VB_BODY : VB_FACE;
  const src = staticFile('avatar/symbat.png');
  const photo = (extra?: React.SVGProps<SVGImageElement>) => (
    <image href={src} x={meta.ox} y={meta.oy} width={meta.w} height={meta.h} {...extra} />
  );
  return (
    <svg width={size} height={(size * vb.h) / vb.w} viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} style={{overflow: 'visible'}}>
      <defs>
        <filter id={`${id}-ol`} x="-20%" y="-20%" width="140%" height="140%">
          <feMorphology in="SourceAlpha" operator="dilate" radius={outline} result="d" />
          <feFlood floodColor="#ffffff" />
          <feComposite in2="d" operator="in" result="o" />
          <feMerge><feMergeNode in="o" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <clipPath id={`${id}-below`}>
          <path d={`M380 ${L[1]} L${L[0]} ${L[1]} Q470 778 ${C[0]} ${C[1]} Q585 770 ${R[0]} ${R[1]} L680 ${R[1]} L680 980 L380 980Z`} />
        </clipPath>
        <filter id={`${id}-blur`}><feGaussianBlur stdDeviation={14} /></filter>
        <mask id={`${id}-m`} maskUnits="userSpaceOnUse" x={0} y={0} width={1400} height={1400}>
          <rect x={442} y={730} width={170} height={175} rx={40} fill="#fff" filter={`url(#${id}-blur)`} />
        </mask>
      </defs>
      <g filter={`url(#${id}-ol)`} transform={`rotate(${tilt} 625 1100)`}>
        {body && (
          <path d="M300 1080 C380 1040 430 1035 450 1035 L800 1035 C830 1035 900 1050 960 1080 C1080 1140 1120 1250 1130 1659 L90 1659 C100 1250 160 1140 300 1080Z" fill={sweater} />
        )}
        {photo()}
        {d > 0.6 && (
          <>
            <path d={gap(d)} fill="#3d1215" />
            {d > 6 && <path d={gap(Math.min(d * 0.35, 6))} fill="#efe7e1" />}
            <g mask={`url(#${id}-m)`}>
              <g transform={`translate(0 ${d})`}>{photo({clipPath: `url(#${id}-below)`})}</g>
            </g>
          </>
        )}
      </g>
    </svg>
  );
};
// Img import keeps Remotion aware of the asset when preloading in Studio
export const preloadAvatar = () => <Img src={staticFile('avatar/symbat.png')} style={{display: 'none'}} />;
