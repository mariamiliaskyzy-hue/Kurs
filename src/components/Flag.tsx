import React from 'react';
import {useCurrentFrame} from 'remotion';

/**
 * Қазақстан туының толқыны (стильдендірілген: көк өріс, 32 сәулелі күн, ұлттық ою жолағы).
 * Фонда бұлдыр әрі нәзік қолданылады. Толқын — тік жолақтарға бөліп, синус бойынша жылжыту + көлеңке.
 */
const W = 1000;
const H = 500;
const SKY = '#00AFCA';
const SUN = '#FEC50C';

const FlagArt: React.FC = () => (
  <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{display: 'block'}}>
    <rect width={W} height={H} fill={SKY} />
    <g transform={`translate(${W * 0.5} ${H * 0.42})`}>
      {Array.from({length: 32}).map((_, i) => (
        <path key={i} d="M-6 -72 L0 -122 L6 -72 Z" fill={SUN} transform={`rotate(${(360 / 32) * i})`} />
      ))}
      <circle r={62} fill={SUN} />
    </g>
    {/* қыран — стильдендірілген, бұлдыр фон үшін қарапайым силуэт */}
    <path
      d={`M${W * 0.5 - 150} ${H * 0.72} C${W * 0.5 - 90} ${H * 0.62} ${W * 0.5 - 40} ${H * 0.66} ${W * 0.5} ${H * 0.7} C${W * 0.5 + 40} ${H * 0.66} ${W * 0.5 + 90} ${H * 0.62} ${W * 0.5 + 150} ${H * 0.72} C${W * 0.5 + 90} ${H * 0.7} ${W * 0.5 + 40} ${H * 0.74} ${W * 0.5} ${H * 0.8} C${W * 0.5 - 40} ${H * 0.74} ${W * 0.5 - 90} ${H * 0.7} ${W * 0.5 - 150} ${H * 0.72} Z`}
      fill={SUN}
    />
    {/* ұлттық ою жолағы */}
    <g fill="none" stroke={SUN} strokeWidth={6}>
      {Array.from({length: 5}).map((_, i) => (
        <g key={i} transform={`translate(52 ${50 + i * 100})`}>
          <path d="M0 0 C0 -20 14 -34 32 -34 C50 -34 56 -18 50 -6 C44 4 30 2 30 -8" />
          <path d="M0 0 C0 -20 -14 -34 -32 -34 C-50 -34 -56 -18 -50 -6 C-44 4 -30 2 -30 -8" />
          <path d="M0 0 C0 20 14 34 32 34 C50 34 56 18 50 6 C44 -4 30 -2 30 8" />
          <path d="M0 0 C0 20 -14 34 -32 34 C-50 34 -56 18 -50 6 C-44 -4 -30 -2 -30 8" />
        </g>
      ))}
    </g>
  </svg>
);

export const WavingFlag: React.FC<{
  width?: number;
  strips?: number;
  amplitude?: number;
  speed?: number;
  blur?: number;
  opacity?: number;
  style?: React.CSSProperties;
}> = ({width = 1600, strips = 36, amplitude = 26, speed = 1, blur = 0, opacity = 1, style}) => {
  const frame = useCurrentFrame();
  const scale = width / W;
  const sw = W / strips;
  const t = (frame / 30) * speed * 2.4;
  return (
    <div style={{position: 'relative', width, height: H * scale + amplitude * 2, opacity, filter: blur ? `blur(${blur}px)` : undefined, ...style}}>
      {Array.from({length: strips}).map((_, i) => {
        const u = i / strips;
        const phase = u * Math.PI * 2.2 - t;
        // тұғырға жақын жерде толқын әлсіз
        const amp = amplitude * (0.15 + 0.85 * u);
        const dy = Math.sin(phase) * amp;
        const shade = Math.cos(phase) * (0.12 + 0.18 * u);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: i * sw * scale,
              top: amplitude + dy,
              width: sw * scale + 1.5,
              height: H * scale,
              overflow: 'hidden',
            }}
          >
            <div style={{position: 'absolute', left: -i * sw * scale, top: 0, width: W * scale, height: H * scale}}>
              <div style={{transform: `scale(${scale})`, transformOrigin: '0 0'}}>
                <FlagArt />
              </div>
            </div>
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: shade > 0 ? `rgba(255,255,255,${shade})` : `rgba(0,20,40,${-shade * 1.3})`,
              }}
            />
          </div>
        );
      })}
    </div>
  );
};
