import type { ReactNode } from 'react';

interface ExternalLinkProps {
  href: string;
  className: string;
  children: ReactNode;
}

// Enlace a otro sitio: se abre en una pestaña nueva de forma segura.
function ExternalLink({ href, className, children }: ExternalLinkProps) {
  return (
    <a
      className={className}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
    </a>
  );
}

export default ExternalLink;
