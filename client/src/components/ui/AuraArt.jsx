import './AuraArt.css';

/**
 * Abstract glowing ethereal aura figure inspired by calm minimalist wellness aesthetics.
 * Contains zero photographic person images — purely luminous gradients and soft blurred forms.
 */
export function AuraFigure({ variant = 'lavender', className = '' }) {
  return (
    <div className={`aura-figure aura-figure--${variant} ${className}`.trim()} aria-hidden="true">
      <div className="aura-figure-glow" />
      <div className="aura-figure-body" />
      <div className="aura-figure-head" />
      <div className="aura-figure-core" />
    </div>
  );
}

/**
 * Horizontal pill/capsule iridescent gradient artwork (inspo Image 2: "Mental health, for real life.")
 */
export function AuraCapsule({ variant = 'warm', className = '', children }) {
  return (
    <div className={`aura-capsule aura-capsule--${variant} ${className}`.trim()} aria-hidden={!children}>
      <div className="aura-capsule-sheen" />
      {children}
    </div>
  );
}

/**
 * Soft circular luminous orb (inspo Image 2 & 3: step cards and 01–04 care cards)
 */
export function AuraOrb({ variant = 'lavender', size = 128, className = '', children }) {
  return (
    <div
      className={`aura-orb aura-orb--${variant} ${className}`.trim()}
      style={{ width: size, height: size }}
      aria-hidden={!children}
    >
      <div className="aura-orb-sheen" />
      {children}
    </div>
  );
}
