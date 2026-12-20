import { useEffect, useRef, useState } from 'react';
import Flag from './Flag';
import { countries } from '../data/countries';
import { useT } from '../i18n';
import { fmtDuration } from '../lib/motions';
import type { Motion } from '../types';

const LEAVE_MS = 500; // debe coincidir con la duración de salida del CSS

export default function MotionAnnounce({ motions }: { motions: Motion[] }) {
  const { t, countryName } = useT();
  const [shown, setShown] = useState<{ motion: Motion; key: number } | null>(null);
  const [leaving, setLeaving] = useState(false);
  const prevLen = useRef(motions.length); // evita que salga al cargar la pantalla

  // Se dispara solo cuando la lista crece, es decir, cuando se añade una moción
  useEffect(() => {
    const prev = prevLen.current;
    prevLen.current = motions.length;
    if (motions.length > prev) {
      setLeaving(false);
      setShown({ motion: motions[motions.length - 1], key: Date.now() });
    }
  }, [motions]);

  // Al hacer clic comienza la salida, y al terminarla se retira
  useEffect(() => {
    if (!leaving) return;
    const id = setTimeout(() => setShown(null), LEAVE_MS);
    return () => clearTimeout(id);
  }, [leaving]);

  // También se puede cerrar con Escape
  useEffect(() => {
    if (!shown) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLeaving(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [shown]);

  if (!shown) return null;
  const m = shown.motion;

  const kindLabel = { mod: t.modCaucus, unmod: t.unmodCaucus, custom: t.customMotion }[m.kind];

  return (
    <div
      className={`motion-announce ${leaving ? 'leaving' : ''}`}
      key={shown.key}
      onClick={() => setLeaving(true)}
      role="dialog"
    >
      <div className="motion-scene">
        {/* Valla: el pivote está a la izquierda */}
        <div className="barrier">
          <span className="barrier-post" />
          <div className="barrier-arm">
            <Flag code={countries[m.proposer]?.flag ?? m.proposer} size={84} />
            <div>
              <div className="barrier-small">{t.proposedBy}</div>
              <div className="barrier-name display">{countryName(m.proposer)}</div>
            </div>
          </div>
        </div>

        {/* Papel por delante */}
        <div className="paper">
          <div className="paper-kind">{kindLabel}</div>
          {m.topic && (
            <div className="paper-row">
              <span>{t.topicLabel}</span>
              <strong>{m.topic}</strong>
            </div>
          )}
          <div className="paper-row">
            <span>{t.duration}</span>
            <strong>{fmtDuration(m.durationSec)}</strong>
          </div>
          {m.kind === 'mod' && m.speakerSec ? (
            <div className="paper-row">
              <span>{t.speakerTimeSec}</span>
              <strong>{fmtDuration(m.speakerSec)}</strong>
            </div>
          ) : null}
        </div>
      </div>

      <div className="motion-hint">{t.clickToContinue}</div>
    </div>
  );
}