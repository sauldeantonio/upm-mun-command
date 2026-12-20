import { useEffect, useRef, useState } from 'react';
import Flag from './Flag';
import { countries } from '../data/countries';
import { useT } from '../i18n';

const DURATION_MS = 2400; // debe coincidir con la duración de las animaciones del CSS

type Props = {
  countryId: string | null; // orador actual
  playKey: number;          // cada vez que sube, se lanza la animación
};

export default function SpeakerSpotlight({ countryId, playKey }: Props) {
  const { countryName } = useT();
  const [shown, setShown] = useState<{ id: string; key: number } | null>(null);
  const prevKey = useRef(playKey); // evita que salga al montar la pantalla

  useEffect(() => {
    if (prevKey.current === playKey) return;
    prevKey.current = playKey;
    if (countryId) setShown({ id: countryId, key: playKey });
  }, [playKey, countryId]);

  // Se retira sola al terminar la animación
  useEffect(() => {
    if (!shown) return;
    const id = setTimeout(() => setShown(null), DURATION_MS);
    return () => clearTimeout(id);
  }, [shown]);

  if (!shown) return null;

  return (
    <div className="spotlight" key={shown.key} aria-hidden>
      <div className="spotlight-card">
        <div className="spotlight-flag">
          <span className="aura" />
          <span className="aura aura-2" />
          <Flag code={countries[shown.id]?.flag ?? shown.id} size={220} />
        </div>
        <div className="spotlight-name display">{countryName(shown.id)}</div>
      </div>
    </div>
  );
}