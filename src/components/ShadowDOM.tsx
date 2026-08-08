"use client";

import React, { useRef, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

interface ShadowDOMProps {
  css: string;
  children: React.ReactNode;
}

export function ShadowDOM({ css, children }: ShadowDOMProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [shadowRoot, setShadowRoot] = useState<ShadowRoot | null>(null);

  useEffect(() => {
    if (hostRef.current && !hostRef.current.shadowRoot) {
      setShadowRoot(hostRef.current.attachShadow({ mode: 'open' }));
    } else if (hostRef.current?.shadowRoot) {
      setShadowRoot(hostRef.current.shadowRoot);
    }
  }, []);

  return (
    <div ref={hostRef} style={{ width: '100%', display: 'flex', flexDirection: 'column' }}>
      {shadowRoot && createPortal(
        <>
          <style>{css}</style>
          {children}
        </>,
        shadowRoot
      )}
    </div>
  );
}
