import React from 'react';

interface DinovLogoProps {
  className?: string;
  variant?: 'light' | 'dark' | 'color';
}

export const DinovLogo: React.FC<DinovLogoProps> = ({
  className = 'h-14 w-auto',
  variant = 'light',
}) => {
  const isLight = variant === 'light';

  const strokeColor = isLight ? '#00aaff' : '#005BAC';
  const subtitleColor = isLight ? '#E0F2FE' : '#005BAC';
  const starColor = isLight ? '#005BAC' : '#00aaff';
  const dividerColor = isLight ? 'rgba(0, 170, 255, 0.6)' : 'rgba(0, 91, 172, 0.75)';

  const brigendsFont = "'Brigends Expanded', 'Brigends', 'Syne', 'Orbitron', 'Montserrat', sans-serif";
  const arialFont = 'Arial, Helvetica, sans-serif';

  const gradId = `dinovTextGrad_${variant}`;
  const glowId = `dinovLogoGlow_${variant}`;
  const textColor = isLight ? `url(#${gradId})` : '#005BAC';

  return (
    <svg
      viewBox="0 0 580 230"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Logo DINOV - Diretoria de Inovação"
    >
      <defs>
        {isLight && (
          <>
            <filter id={glowId} x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow
                dx="0"
                dy="2"
                stdDeviation="2.5"
                floodColor="#005BAC"
                floodOpacity="0.45"
              />
            </filter>

            <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#cceeff" />
            </linearGradient>
          </>
        )}
      </defs>

      {/* Main Title: DINOV in Brigends Expanded */}
      <g filter={isLight ? `url(#${glowId})` : undefined}>
        <text
          x="290"
          y="114"
          textAnchor="middle"
          fill={textColor}
          fontFamily={brigendsFont}
          fontSize="106"
          fontWeight="900"
          letterSpacing="6"
        >
          DINOV
        </text>
      </g>

      {/* Divider with central Star */}
      <g transform="translate(0, 138)">
        <line
          x1="45"
          y1="0"
          x2="270"
          y2="0"
          stroke={dividerColor}
          strokeWidth="1.8"
          strokeLinecap="round"
        />

        <polygon
          points="290,-7 292.5,-1.5 298.5,-1.5 293.5,2 295.5,7.5 290,4 284.5,7.5 286.5,2 281.5,-1.5 287.5,-1.5"
          fill={starColor}
          stroke={strokeColor}
          strokeWidth="0.75"
        />

        <line
          x1="310"
          y1="0"
          x2="535"
          y2="0"
          stroke={dividerColor}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </g>

      {/* Subtitle: DIRETORIA DE INOVAÇÃO (com INOVAÇÃO em negrito) */}
      <text
        x="290"
        y="182"
        textAnchor="middle"
        fill={subtitleColor}
        fontFamily={arialFont}
        fontSize="24"
        letterSpacing="3.6"
      >
        <tspan fontWeight="400">DIRETORIA DE </tspan>
        <tspan fontWeight="900">INOVAÇÃO</tspan>
      </text>
    </svg>
  );
};
