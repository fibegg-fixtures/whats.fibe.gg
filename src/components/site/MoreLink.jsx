import React from 'react';
import Link from '@docusaurus/Link';

// A text link that ends in a small drawn chevron, for "read more" style actions.
export function Chevron(props) {
  return (
    <svg viewBox="0 0 8 14" aria-hidden="true" focusable="false" {...props}>
      <path d="M1.5 1.5 6.5 7l-5 5.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function MoreLink({to, href, children, className = '', ...rest}) {
  const external = Boolean(href) && /^https?:/.test(href);
  const target = to ? {to} : {href};
  // In-page jumps stay plain anchors: Docusaurus Link only knows heading ids.
  if (!to && href?.startsWith('#')) {
    return (
      <a href={href} className={`fx-more ${className}`.trim()} {...rest}>
        {children}
        <Chevron />
      </a>
    );
  }
  return (
    <Link
      {...target}
      {...(external ? {target: '_blank', rel: 'noopener noreferrer'} : {})}
      className={`fx-more ${className}`.trim()}
      {...rest}
    >
      {children}
      <Chevron />
    </Link>
  );
}
