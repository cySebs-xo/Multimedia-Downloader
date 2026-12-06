import { useLanguage } from '../hooks/useLanguage';

export default function Footer() {
  const { t } = useLanguage();
  const year = new Date().getFullYear();

  const legalLinks = [
    { href: '/legal/que-es-linkfetch', label: t.footerAbout },
    { href: '/legal/privacidad', label: t.footerPrivacy },
    { href: '/legal/terminos', label: t.footerTerms },
  ];

  function openCookieSettings() {
    document.dispatchEvent(new CustomEvent('linkfetch:open-cookie-settings'));
  }

  return (
    <footer style={{
      borderTop: '1px solid var(--border)',
      background: 'var(--bg-primary)',
      padding: '1.5rem clamp(0.75rem, 5vw, 3rem)',
      textAlign: 'center',
    }}>
      <nav
        aria-label={t.footerLegalNav}
        className="footer-legal"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.35rem 1.1rem',
          marginBottom: '1rem',
          fontFamily: '"Space Mono", monospace',
          fontSize: '0.72rem',
        }}
      >
        {legalLinks.map((link) => (
          <a
            key={link.href}
            href={link.href}
            style={{ color: 'var(--text-muted)', textDecoration: 'none' }}
          >
            {link.label}
          </a>
        ))}
        <button
          type="button"
          onClick={openCookieSettings}
          className="footer-legal-link"
          style={{
            background: 'none',
            border: 'none',
            padding: 0,
            margin: 0,
            font: 'inherit',
            color: 'var(--text-muted)',
            cursor: 'pointer',
          }}
        >
          {t.footerCookieSettings}
        </button>
      </nav>

      <div
        style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'center', gap: '0.3rem', width: '100%' }}
      >
        <p
          style={{ fontFamily: '"Space Mono", monospace', fontSize: '0.72rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.4, textAlign: 'center' }}
        >
          <span style={{ fontFamily: '"Segoe UI", sans-serif' }}>©</span>
          {' '}
          <span data-current-year>{year}</span>
          {' '}
          {t.footerRights}
        </p>
      </div>
      <p style={{ fontFamily: '"Space Mono", monospace', fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem', flexWrap: 'wrap' }}>
        <a
          href="https://github.com/cySebs-xo"
          target="_blank"
          rel="noopener noreferrer"
          className="footer-github"
          style={{ color: 'var(--text-muted)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
        >
          GitHub
          <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor">
            <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>
          </svg>
        </a>
      </p>

      <style>{`
        @media (max-width: 640px) {
          .footer-github { padding: 0.5rem; }
        }
        @media (hover: hover) {
          .footer-github:hover { color: var(--text-secondary) !important; }
          .footer-legal a:hover,
          .footer-legal-link:hover { color: var(--text-secondary) !important; }
        }
      `}</style>
    </footer>
  );
}
