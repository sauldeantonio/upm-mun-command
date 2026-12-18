import { useState } from 'react';
import type { MouseEvent } from 'react';

type Ripple = { id: number; x: number; y: number };

export default function NavTab({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  const [ripples, setRipples] = useState<Ripple[]>([]);

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setRipples((rs) => [...rs, { id: Date.now() + Math.random(), x: e.clientX - rect.left, y: e.clientY - rect.top }]);
    onClick();
  };

  return (
    <button className={`nav-tab ${active ? 'active' : ''}`} onClick={handleClick}>
      {label}
      {ripples.map((r) => (
        <span
          key={r.id}
          className="ripple"
          style={{ left: r.x, top: r.y }}
          onAnimationEnd={() => setRipples((rs) => rs.filter((x) => x.id !== r.id))}
        />
      ))}
    </button>
  );
}