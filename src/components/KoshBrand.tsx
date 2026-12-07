import { useId } from 'react';

/** Centered 164x164 viewBox path data matching the simple Kosh arch mark. */
export const KOSH_SIMPLE_ARCH_PATH =
  'M47 18.5C25 18.5 10 35.5 10 57.5C10 76.5 23 89.5 40 97.5C49 101.5 53 109.5 54 118.5C56 135.5 66 145.5 82 145.5C98 145.5 108 135.5 110 118.5C111 109.5 115 101.5 124 97.5C141 89.5 154 76.5 154 57.5C154 35.5 139 18.5 117 18.5C107 18.5 101 26.5 98 38.5C94 53.5 89 60.5 82 60.5C75 60.5 70 53.5 66 38.5C63 26.5 57 18.5 47 18.5ZM47 32.5C33 32.5 22 43.5 22 57.5C22 69.5 30 77.5 45 84.5C59 91.5 65 99.5 67 116.5C68 127.5 73 133.5 82 133.5C91 133.5 96 127.5 97 116.5C99 99.5 105 91.5 119 84.5C134 77.5 142 69.5 142 57.5C142 43.5 131 32.5 117 32.5C114 32.5 112 36.5 109 43.5C103 62.5 94 73.5 82 73.5C70 73.5 61 62.5 55 43.5C52 36.5 50 32.5 47 32.5Z';

const KOSH_UNSHIFTED_ARCH_PATH =
  'M47 25C25 25 10 42 10 64C10 83 23 96 40 104C49 108 53 116 54 125C56 142 66 152 82 152C98 152 108 142 110 125C111 116 115 108 124 104C141 96 154 83 154 64C154 42 139 25 117 25C107 25 101 33 98 45C94 60 89 67 82 67C75 67 70 60 66 45C63 33 57 25 47 25ZM47 39C33 39 22 50 22 64C22 76 30 84 45 91C59 98 65 106 67 123C68 134 73 140 82 140C91 140 96 134 97 123C99 106 105 98 119 91C134 84 142 76 142 64C142 50 131 39 117 39C114 39 112 43 109 50C103 69 94 80 82 80C70 80 61 69 55 50C52 43 50 39 47 39Z';

interface BrandIconProps {
  className?: string;
}

/** Crisp flat squircle icon used for smaller UI contexts (navbar, footer, favicons). */
export function KoshSimpleMark({ className = 'h-5 w-5 shrink-0' }: BrandIconProps) {
  return (
    <svg viewBox="0 0 164 164" fill="none" aria-hidden="true" className={className}>
      <rect width="164" height="164" rx="36" fill="#1C2A3D" />
      <rect
        x="1"
        y="1"
        width="162"
        height="162"
        rx="35"
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.14"
        strokeWidth="2"
      />
      <path fill="#E8EEF6" fillRule="evenodd" d={KOSH_SIMPLE_ARCH_PATH} />
    </svg>
  );
}

/** Layered metallic Kosh desktop app icon with SSR-safe unique gradient & clip IDs. */
export function KoshAppIcon({ className = 'h-10 w-10 shrink-0' }: BrandIconProps) {
  const uid = useId().replace(/:/g, '');
  const bgId = `${uid}-bg`;
  const metalId = `${uid}-metal`;
  const depthId = `${uid}-depth`;
  const shineId = `${uid}-shine`;
  const archId = `${uid}-arch`;
  const clipId = `${uid}-clip`;

  return (
    <svg viewBox="0 0 164 164" fill="none" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id={bgId} x1="18" y1="8" x2="146" y2="158" gradientUnits="userSpaceOnUse">
          <stop stopColor="#35445D" />
          <stop offset=".5" stopColor="#192638" />
          <stop offset="1" stopColor="#0B1220" />
        </linearGradient>

        <linearGradient id={metalId} x1="43" y1="25" x2="119" y2="148" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF" />
          <stop offset=".22" stopColor="#E9EFF8" />
          <stop offset=".52" stopColor="#C4CFDE" />
          <stop offset=".78" stopColor="#AAB7C8" />
          <stop offset="1" stopColor="#E7EDF5" />
        </linearGradient>

        <linearGradient id={depthId} x1="40" y1="40" x2="135" y2="150" gradientUnits="userSpaceOnUse">
          <stop stopColor="#9EACC0" />
          <stop offset=".55" stopColor="#64758D" />
          <stop offset="1" stopColor="#35445A" />
        </linearGradient>

        <linearGradient id={shineId} x1="82" y1="26" x2="82" y2="83" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF" stopOpacity=".38" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>

        <path id={archId} fillRule="evenodd" d={KOSH_UNSHIFTED_ARCH_PATH} />

        <clipPath id={clipId}>
          <use href={`#${archId}`} />
        </clipPath>
      </defs>

      <rect width="164" height="164" rx="36" fill={`url(#${bgId})`} />
      <circle cx="82" cy="47" r="91" fill="#8DADE0" opacity=".055" />

      <g transform="translate(0 -6.5)">
        <use href={`#${archId}`} fill="#080F1B" transform="translate(0 4)" />
        <use href={`#${archId}`} fill={`url(#${depthId})`} transform="translate(0 2)" />
        <use href={`#${archId}`} fill={`url(#${metalId})`} />

        <g clipPath={`url(#${clipId})`}>
          <rect x="10" y="23" width="144" height="63" fill={`url(#${shineId})`} />
        </g>
      </g>

      <rect
        x=".75"
        y=".75"
        width="162.5"
        height="162.5"
        rx="36"
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity=".12"
        strokeWidth="1.5"
      />
    </svg>
  );
}
