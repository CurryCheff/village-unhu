import React from 'react';

// Line icons from the dashboard mockup. They take the text colour around them.
const paths = {
  leaf: ['M5 19c0-8 5-14 14-14 0 9-6 14-14 14z', 'M5 19c3-4 6-7 10-9'],
  home: ['M3 11l9-8 9 8', 'M5 10v10h14V10'],
  invite: ['M3 6h18v12H3z', 'M3 7l9 6 9-6'],
  signOut: ['M9 4H5v16h4', 'M16 8l4 4-4 4', 'M20 12H9'],
  check: ['M3 12a9 9 0 1018 0 9 9 0 10-18 0', 'M8 12.5l2.7 2.7L16 9.5'],
  info: ['M3 12a9 9 0 1018 0 9 9 0 10-18 0', 'M12 11v5', 'M12 7.5v.1'],
  alert: ['M3 12a9 9 0 1018 0 9 9 0 10-18 0', 'M12 8v5', 'M12 16.5v.1'],
};

export default function Icon({ name, size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0"
      aria-hidden="true"
    >
      {paths[name].map((d) => <path key={d} d={d} />)}
    </svg>
  );
}
