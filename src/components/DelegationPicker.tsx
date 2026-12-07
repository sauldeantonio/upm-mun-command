import { useState } from 'react';
import Flag from './Flag';
import { getPresent } from '../hooks/getPresent';
import { countries } from '../data/countries';
import { useT } from '../i18n';
import type { Committee } from '../types';

// Quita tildes y mayúsculas para que "belgica" encuentre "Bélgica"
const norm = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

type Props = {
  committee: Committee;
  value: string; // id del país elegido, o '' si no hay
  onChange: (id: string) => void;
};

export default function DelegationPicker({ committee, value, onChange }: Props) {
  const present = getPresent(committee);
  const { t, countryName } = useT();
  const [query, setQuery] = useState('');

  // Ya elegida: muestra la ficha con opción de cambiar
  if (value) {
    return (
      <div
        className="row"
        style={{ border: '1px solid #bbb', borderRadius: 8, padding: '6px 10px', borderBottom: '1px solid #bbb' }}
      >
        <Flag code={countries[value]?.flag ?? value} size={28} />
        <strong style={{ flex: 1 }}>{countryName(value)}</strong>
        <button
          className="btn btn-gray btn-icon"
          title={t.remove}
          onClick={() => {
            onChange('');
            setQuery('');
          }}
        >
          ✕
        </button>
      </div>
    );
  }

  const results = present.filter((c) => norm(countryName(c.id)).includes(norm(query)));

  return (
    <div>
      <input
        className="search"
        style={{ margin: '0 0 8px' }}
        placeholder={t.search}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <div style={{ maxHeight: 180, overflowY: 'auto', border: '1px solid #eee', borderRadius: 8 }}>
        {present.length === 0 && <p style={{ color: '#888', padding: 8, margin: 0 }}>{t.noPresent}</p>}
        {results.map((c) => (
          <button key={c.id} type="button" className="list-item" onClick={() => onChange(c.id)}>
            <Flag code={c.flag} size={28} />
            {countryName(c.id)}
          </button>
        ))}
      </div>
    </div>
  );
}