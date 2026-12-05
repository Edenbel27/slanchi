import './BrandLogo.css';

export default function BrandLogo({ className = '' }) {
  return (
    <span className={`brand-logo ${className}`.trim()}>
      <svg className="brand-logo-mark" viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <circle cx="14" cy="14" r="3.2" fill="currentColor" />
        <path d="M14 2.5v4.8M14 20.7v4.8M2.5 14h4.8M20.7 14h4.8M5.9 5.9l3.4 3.4M18.7 18.7l3.4 3.4M22.1 5.9l-3.4 3.4M9.3 18.7l-3.4 3.4" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
      </svg>
      <span className="brand-logo-wordmark">slanchi</span>
    </span>
  );
}
