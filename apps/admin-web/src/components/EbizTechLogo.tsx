import React from 'react';

interface EbizTechLogoProps {
  height?: number;
  className?: string;
  theme?: 'dark' | 'light' | 'auto';
  showTagline?: boolean;
  variant?: 'vector' | 'image';
}

export const EbizTechLogo: React.FC<EbizTechLogoProps> = ({
  height = 36,
  className = '',
  theme = 'auto',
  showTagline = true,
  variant = 'vector',
}) => {
  const isDark = theme === 'dark';

  if (variant === 'image') {
    return (
      <div
        className={`ebiztech-brand-container ${className}`}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          background: isDark ? 'rgba(255, 255, 255, 0.95)' : 'transparent',
          padding: isDark ? '4px 8px' : '0',
          borderRadius: isDark ? '6px' : '0',
          boxShadow: isDark ? '0 2px 8px rgba(0,0,0,0.25)' : 'none',
        }}
      >
        <img
          src="/ebiztech-logo.jpg"
          alt="ebiZtech - E Business Technology Solutions"
          style={{
            height: `${height}px`,
            width: 'auto',
            objectFit: 'contain',
            display: 'block',
          }}
        />
      </div>
    );
  }

  // Crisp Vector Typography rendering matching official brand identity
  return (
    <div
      className={`ebiztech-brand-container ${className}`}
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        lineHeight: 1,
        fontFamily: "'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          fontWeight: 900,
          fontSize: `${height}px`,
          letterSpacing: '-0.04em',
        }}
      >
        {/* 'ebi' in signature vibrant crimson red */}
        <span style={{ color: '#e31e24', fontWeight: 900 }}>ebi</span>

        {/* Stylized 'Z' with dynamic angle cut */}
        <span
          style={{
            position: 'relative',
            display: 'inline-block',
            fontWeight: 900,
            transform: 'skewX(-6deg)',
            marginRight: '2px',
          }}
        >
          <span style={{ color: '#e31e24' }}>Z</span>
          <span
            style={{
              position: 'absolute',
              top: '48%',
              left: 0,
              width: '100%',
              height: Math.max(2, Math.round(height * 0.08)),
              background: isDark ? '#0a0f1d' : '#ffffff',
              transform: 'translateY(-50%) rotate(-35deg)',
            }}
          />
        </span>

        {/* 'tech' in high-contrast neutral */}
        <span
          style={{
            color: isDark ? '#ffffff' : theme === 'light' ? '#111827' : 'currentColor',
            fontWeight: 900,
          }}
        >
          tech
        </span>
      </div>

      {/* Red accent divider line */}
      <div
        style={{
          width: '100%',
          height: Math.max(2, Math.round(height * 0.06)),
          background: '#e31e24',
          margin: `${Math.max(2, Math.round(height * 0.08))}px 0 ${Math.max(2, Math.round(height * 0.08))}px`,
          borderRadius: '1px',
        }}
      />

      {/* Corporate Tagline */}
      {showTagline && (
        <span
          style={{
            fontSize: `${Math.max(8.5, Math.round(height * 0.28))}px`,
            fontWeight: 700,
            letterSpacing: '0.02em',
            color: isDark ? '#94a3b8' : theme === 'light' ? '#334155' : 'currentColor',
            whiteSpace: 'nowrap',
          }}
        >
          E Business Technology Solutions
        </span>
      )}
    </div>
  );
};

export default EbizTechLogo;
