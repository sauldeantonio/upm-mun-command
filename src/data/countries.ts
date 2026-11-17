import type { Country } from '../types';

// Atajo: el id es el código ISO de 2 letras y sirve también para la bandera
const c = (id: string, es: string, en: string): Country => ({
  id,
  flag: id,
  name: { es, en },
});

const list: Country[] = [
  c('us', 'Estados Unidos', 'United States of America'),
  c('cn', 'China', 'China'),
  c('ru', 'Rusia', 'Russia'),
  c('in', 'India', 'India'),
  c('gb', 'Reino Unido', 'United Kingdom'),
  c('jp', 'Japón', 'Japan'),
  c('fr', 'Francia', 'France'),
  c('kr', 'Corea del Sur', 'South Korea'),
  c('no', 'Noruega', 'Norway'),
  c('ca', 'Canadá', 'Canada'),
  c('sa', 'Arabia Saudí', 'Saudi Arabia'),
  c('eg', 'Egipto', 'Egypt'),
  c('tr', 'Turquía', 'Turkey'),
  c('dk', 'Dinamarca', 'Denmark'),
  c('gr', 'Grecia', 'Greece'),
  c('es', 'España', 'Spain'),
  c('id', 'Indonesia', 'Indonesia'),
  c('pa', 'Panamá', 'Panama'),
  c('mh', 'Islas Marshall', 'Marshall Islands'),
  c('sg', 'Singapur', 'Singapore'),
  c('ng', 'Nigeria', 'Nigeria'),
  c('au', 'Australia', 'Australia'),
  c('ye', 'Yemen', 'Yemen'),
  c('nl', 'Países Bajos', 'Netherlands'),
  c('fj', 'Fiyi', 'Fiji'),
];

// Convierte la lista en un diccionario { us: {...}, cn: {...}, ... }
export const countries: Record<string, Country> = Object.fromEntries(
  list.map((country) => [country.id, country])
);