// Custom lettering scales independently of font loading and viewport height.
const glyphs = [
  "M0 0H110C159 0 186 18 186 54Q186 89 153 100C180 107 192 124 192 151C192 191 161 212 114 212H0ZM56 43V83H105Q129 83 129 63Q129 43 105 43ZM56 124V169H108Q134 169 134 146Q134 124 108 124Z",
  "M204 0H373V46H260V82H364V126H260V166H375V212H204Z",
  "M389 0H495C552 0 579 28 579 73Q579 119 538 137L587 212H522L481 145H446V212H389ZM446 46V101H491Q521 101 521 73Q521 46 491 46Z",
  "M594 0H651V85L724 0H792L711 90L796 212H728L672 130L651 153V212H594Z",
  "M803 0H972V46H859V82H963V126H859V166H974V212H803Z",
];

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
