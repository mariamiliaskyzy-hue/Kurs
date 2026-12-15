import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Avatar, AvatarProps} from './Avatar';

/** Kazakh ornamental wall carpet (qoshqar-müiz / ram-horn motifs) */
export const Carpet: React.FC<{w: number; h: number}> = ({w, h}) => {
  const horn = (x: number, y: number, s: number, c: string, r = 0) => (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <path d="M0 20 C0 -10 -30 -14 -34 6 C-37 22 -18 28 -12 16 M0 20 C0 -10 30 -14 34 6 C37 22 18 28 12 16 M0 20 L0 40" fill="none" stroke={c} strokeWidth={7} strokeLinecap="round" />
    </g>
  );
  const cols = 5;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <rect width={w} height={h} rx={10} fill="#8e2430" />
      <rect x={14} y={14} width={w - 28} height={h - 28} fill="none" stroke="#f0b443" strokeWidth={6} />
      <rect x={30} y={30} width={w - 60} height={h - 60} fill="#1f2752" />
      {/* border motifs */}
      {Array.from({length: Math.floor((w - 80) / 70)}).map((_, i) => (
        <g key={i}>{horn(70 + i * 70, 44, 0.55, '#f0b443')}{horn(70 + i * 70, h - 44, 0.55, '#f0b443', 180)}</g>
      ))}
      <rect x={70} y={80} width={w - 140} height={h - 160} fill="#a32c38" stroke="#f0b443" strokeWidth={4} />
      {/* central medallion */}
      <g transform={`translate(${w / 2} ${h / 2})`}>
        <path d={`M0 -${h * 0.3} L${w * 0.28} 0 L0 ${h * 0.3} L-${w * 0.28} 0Z`} fill="#1f2752" stroke="#f0b443" strokeWidth={5} />
        <path d={`M0 -${h * 0.18} L${w * 0.16} 0 L0 ${h * 0.18} L-${w * 0.16} 0Z`} fill="#e9853f" />
        {horn(0, -30, 1.1, '#fff4dc')}{horn(0, 30, 1.1, '#fff4dc', 180)}
        {horn(-70, 0, 0.8, '#f0b443', -90)}{horn(70, 0, 0.8, '#f0b443', 90)}
      </g>
      {Array.from({length: cols}).map((_, i) => (
        <g key={i}>{horn(110 + (i * (w - 220)) / (cols - 1), 130, 0.7, '#f7d27a')}{horn(110 + (i * (w - 220)) / (cols - 1), h - 130, 0.7, '#f7d27a', 180)}</g>
      ))}
      {/* fringe */}
      {Array.from({length: Math.floor(w / 18)}).map((_, i) => (
        <line key={i} x1={9 + i * 18} y1={h} x2={9 + i * 18} y2={h + 20} stroke="#e8d3a8" strokeWidth={4} />
      ))}
    </svg>
  );
};

/** Night room: carpet, window, warm lamp, desk with laptop and tea. Screen content via `screen`. */
export const Room: React.FC<{avatar?: AvatarProps; screen?: React.ReactNode; avatarX?: number; children?: React.ReactNode}> = ({avatar, screen, avatarX = 360, children}) => {
  const f = useCurrentFrame();
  const flicker = 0.92 + 0.04 * Math.sin(f / 9) + 0.03 * Math.sin(f / 3.7);
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: 'linear-gradient(#17121f, #251a22 60%, #2b1d1f)'}}>
      {/* window */}
      <div style={{position: 'absolute', left: 810, top: 250, width: 220, height: 380, borderRadius: 14, background: 'linear-gradient(#0b1530, #1b2550)', border: '14px solid #3a2a26', overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 110, top: 50, width: 64, height: 64, borderRadius: 32, background: '#fdf1c7', boxShadow: '0 0 40px #fdf1c7'}} />
        <div style={{position: 'absolute', left: 128, top: 42, width: 60, height: 60, borderRadius: 30, background: '#14204a'}} />
        {[[30, 40], [70, 150], [150, 220], [40, 270], [160, 300], [90, 90]].map(([x, y], i) => (
          <div key={i} style={{position: 'absolute', left: x, top: y, width: 5, height: 5, borderRadius: 3, background: '#fff', opacity: 0.5 + 0.5 * Math.sin(f / 10 + i)}} />
        ))}
        <div style={{position: 'absolute', left: 89, top: 0, width: 14, height: '100%', background: '#3a2a26'}} />
      </div>
      {/* carpet */}
      <div style={{position: 'absolute', left: 90, top: 270, transform: 'rotate(-1deg)'}}><Carpet w={660} h={760} /></div>
      {/* lamp glow */}
      <div style={{position: 'absolute', left: 520, top: 520, width: 900, height: 900, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(255,184,107,.38), rgba(255,140,80,.12) 45%, transparent 70%)', opacity: flicker}} />
      {/* avatar */}
      {avatar && <div style={{position: 'absolute', left: avatarX, top: 470 + Math.sin(f / 22) * 4}}><Avatar size={560} {...avatar} /></div>}
      {/* desk */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1190, bottom: 0, background: 'linear-gradient(#7a4e36, #5a3826 6%, #3b241a)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1190, height: 22, background: '#9a6646'}} />
      {/* lamp */}
      <div style={{position: 'absolute', left: 930, top: 840, width: 14, height: 360, background: '#2c2c30'}} />
      <div style={{position: 'absolute', left: 860, top: 800, width: 150, height: 90, background: '#f5c542', clipPath: 'polygon(20% 0, 80% 0, 100% 100%, 0 100%)', boxShadow: '0 0 60px #ffcf6b'}} />
      <div style={{position: 'absolute', left: 870, top: 885, width: 130, height: 30, borderRadius: '50%', background: '#fff3c4', filter: 'blur(6px)', opacity: flicker}} />
      <div style={{position: 'absolute', left: 890, top: 1180, width: 100, height: 18, borderRadius: 9, background: '#2c2c30'}} />
      {/* laptop */}
      <div style={{position: 'absolute', left: 50, top: 860, width: 440, height: 300, background: '#2a2a30', borderRadius: 18, padding: 14, boxShadow: '0 0 60px rgba(120,160,255,.25)'}}>
        <div style={{width: '100%', height: '100%', background: '#121214', borderRadius: 8, overflow: 'hidden', position: 'relative'}}>{screen}</div>
      </div>
      <div style={{position: 'absolute', left: 20, top: 1160, width: 500, height: 34, background: '#3a3a42', clipPath: 'polygon(4% 0, 96% 0, 100% 100%, 0 100%)', borderRadius: 4}} />
      {/* tea cup + steam */}
      <div style={{position: 'absolute', left: 760, top: 1095, width: 96, height: 100, background: '#fdf6ee', borderRadius: '6px 6px 30px 30px'}}>
        <div style={{position: 'absolute', top: 30, width: '100%', height: 8, background: '#ff6b5b'}} />
        <div style={{position: 'absolute', top: 48, left: 12, right: 12, height: 6, borderTop: '5px dotted #f5c542'}} />
        <div style={{position: 'absolute', right: -30, top: 22, width: 40, height: 46, border: '9px solid #fdf6ee', borderRadius: 22, borderLeft: 'none'}} />
      </div>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{position: 'absolute', left: 790 + i * 16, top: 1010 - ((f * 1.2 + i * 30) % 90), width: 10, height: 40, borderRadius: 6,
          background: 'rgba(255,255,255,.35)', filter: 'blur(4px)', opacity: 1 - ((f * 1.2 + i * 30) % 90) / 90}} />
      ))}
      {children}
    </div>
  );
};
