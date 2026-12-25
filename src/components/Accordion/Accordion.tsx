import type { ReactNode } from "react";

export interface AccordionProps {
  heading: ReactNode;
  children: ReactNode;
  className?: string;
}

export function Accordion({ heading, children, className }: AccordionProps) {
  return (
    <details className={className}>
      <summary>{heading}</summary>
      {children}
    </details>
  );
}
