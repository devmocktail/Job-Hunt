import Svg, { Circle, Defs, G, LinearGradient, Mask, Path, Rect, Stop } from 'react-native-svg';

const CASE =
  'M420 372 V336 A52 52 0 0 1 472 284 H552 A52 52 0 0 1 604 336 V372 H664 A64 64 0 0 1 728 436 V660 A64 64 0 0 1 664 724 H360 A64 64 0 0 1 296 660 V436 A64 64 0 0 1 360 372 Z M468 372 H556 V344 A12 12 0 0 0 544 332 H480 A12 12 0 0 0 468 344 Z';
const BACK = 'M140 512 A372 122 0 0 1 512 390';
const FRONT = 'M140 512 A372 122 0 0 0 884 512';
const TILT = 'rotate(-24 512 512)';
const FULL = { x: 0, y: 0, width: 1024, height: 1024, maskUnits: 'userSpaceOnUse' } as const;

/** The JobOrbit logo: a briefcase in orbit. Same drawing as assets/logo.svg, which the app icons are made from. */
export function Logo({ size = 34 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 1024 1024" accessibilityLabel="JobOrbit logo">
      <Defs>
        <LinearGradient id="logoBg" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#8B5CFF" />
          <Stop offset="1" stopColor="#2F6BFF" />
        </LinearGradient>
        <Mask id="logoCase" {...FULL}>
          <Rect width="1024" height="1024" fill="#fff" />
          <Path d={FRONT} transform={TILT} stroke="#000" strokeWidth={96} fill="none" />
        </Mask>
        <Mask id="logoBack" {...FULL}>
          <Rect width="1024" height="1024" fill="#fff" />
          <Path d={CASE} fill="#000" stroke="#000" strokeWidth={52} strokeLinejoin="round" />
        </Mask>
        <Mask id="logoFront" {...FULL}>
          <Rect width="1024" height="1024" fill="#fff" />
          <Circle cx={865.4} cy={473.9} r={82} fill="#000" transform={TILT} />
        </Mask>
      </Defs>
      <Rect width="1024" height="1024" rx="230" fill="url(#logoBg)" />
      <G mask="url(#logoCase)">
        <Path d={CASE} fill="#fff" fillRule="evenodd" />
      </G>
      <G mask="url(#logoBack)">
        <Path d={BACK} transform={TILT} stroke="#fff" strokeWidth={44} fill="none" />
      </G>
      <G mask="url(#logoFront)">
        <Path d={FRONT} transform={TILT} stroke="#fff" strokeWidth={44} fill="none" />
      </G>
      <Circle cx={865.4} cy={473.9} r={54} fill="#2FE3A5" transform={TILT} />
    </Svg>
  );
}
