import { useRef } from 'react';
import './SicksaintLogo.css';

/**
 * Reusable SICKSAINT Definitive Liquid-Chrome Logo Component.
 *
 * Variants:
 *  - "primary"    : Emblem + SICKSAINT. + DIGITAL SERVICES (auto-simplifies on <=760px if responsive)
 *  - "mobile"     : Emblem + SICKSAINT.
 *  - "emblem"     : Emblem only (favicon / avatar / loader)
 *  - "stacked"    : Emblem centered/stacked over wordmark & descriptor (footer / social)
 *
 * Sizes: "sm" | "md" | "lg"
 */
export default function SicksaintLogo({
  variant = 'primary',
  size = 'md',
  responsive = true,
  loading = false,
  className = '',
}) {
  const ref = useRef(null);

  const handlePointerMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    el.style.setProperty('--ss-lx', `${x.toFixed(1)}%`);
    el.style.setProperty('--ss-ly', `${y.toFixed(1)}%`);
  };

  const handlePointerLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--ss-lx', '50%');
    el.style.setProperty('--ss-ly', '35%');
  };

  const showText = variant !== 'emblem';
  const showDesc = variant === 'primary' || variant === 'stacked';

  const classes = [
    'ss-logo',
    `ss-logo--${variant}`,
    size !== 'md' ? `ss-logo--${size}` : '',
    responsive && variant === 'primary' ? 'ss-logo--responsive' : '',
    loading ? 'ss-logo--loading' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span
      ref={ref}
      className={classes}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-label="SICKSAINT Digital Services"
    >
      <span className="ss-logo__emblem">
        <span className="ss-logo__rim" aria-hidden="true" />
        <img
          src="/assets/logo/sicksaint-emblem-header-2x.png"
          srcSet="/assets/logo/sicksaint-emblem-header-1x.png 1x, /assets/logo/sicksaint-emblem-header-2x.png 2x"
          alt="SICKSAINT Digital Services"
          className="ss-logo__img"
          decoding="async"
        />
        <span className="ss-logo__light" aria-hidden="true" />
        <span className="ss-logo__sheen" aria-hidden="true" />
        {/* Single fine 4-point chrome spark glint at the top blade tip on hover */}
        <svg
          className="ss-logo__glint"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M12 0L13.6 10.4L24 12L13.6 13.6L12 24L10.4 13.6L0 12L10.4 10.4L12 0Z"
            fill="#FFFFFF"
          />
          <circle cx="12" cy="12" r="2.2" fill="#C8311C" opacity="0.45" />
        </svg>
      </span>

      {showText && (
        <span className="ss-logo__text">
          <span className="ss-logo__word">
            SICKSAINT<i className="ss-logo__dot">.</i>
          </span>
          {showDesc && <span className="ss-logo__desc">DIGITAL SERVICES</span>}
        </span>
      )}
    </span>
  );
}
