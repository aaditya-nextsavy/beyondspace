/** A label that rolls up to a copy of itself on hover (styles: .r in base.css). */
export function Roll({ children }: { children: string }) {
  return (
    <span className="r">
      <span>{children}</span>
      <span aria-hidden="true">{children}</span>
    </span>
  );
}

/** The close label used in every drawer bar. */
export function CloseIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 11 11" stroke="currentColor" aria-hidden="true">
      <path d="M1 1l9 9M10 1l-9 9" />
    </svg>
  );
}
