import { glyphs } from "../../data/wordmark";

export function Wordmark() {
  return (
    <svg
      className="wordmark"
      viewBox="0 0 974 212"
      preserveAspectRatio="none"
      aria-hidden="true"
      fill="currentColor"
    >
      {glyphs.map((d, i) => (
        <path key={i} d={d} fillRule="evenodd" />
      ))}
    </svg>
  );
}

export function Brand() {
  return (
    <svg
      className="brand"
      viewBox="0 0 59 40"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M11 1H1L-9 39H1Z" transform="translate(10 0)" />
      <path
        fillRule="evenodd"
        d="M25 1H43C56 1 60 14 49 20C57 27 50 39 38 39H15ZM33 9L31 16H41C46 16 48 9 42 9ZM29 23L27 31H38C44 31 45 23 39 23Z"
      />
    </svg>
  );
}

export function Star() {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="currentColor"
      aria-hidden="true"
      className="asterisk"
    >
      {[0, 45, 90, 135].map((a) => (
        <rect
          key={a}
          x="33"
          width="14"
          height="80"
          transform={`rotate(${a} 40 40)`}
        />
      ))}
    </svg>
  );
}
