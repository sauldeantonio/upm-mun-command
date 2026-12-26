import type { Country } from '../types';

// Atajo: el id es el código ISO de 2 letras y sirve también para la bandera
const c = (id: string, es: string, en: string): Country => ({
  id,
  flag: id,
  name: { es, en },
});

//Después de IMO salen los exclusivos de ese comité
const list: Country[] = [
  //IMO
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
  c('sa', 'Arabia Saudita', 'Saudi Arabia'),
  c('eg', 'Egipto', 'Egypt'),
  c('tr', 'Turquía', 'Türkiye'),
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

  // IAEA
  c('ir', 'Irán', 'Iran'),
  c('il', 'Israel', 'Israel'),
  c('qa', 'Catar', 'Qatar'),
  c('pk', 'Pakistán', 'Pakistan'),
  c('ae', 'Emiratos Árabes Unidos', 'United Arab Emirates'),
  c('za', 'Sudáfrica', 'South Africa'),
  c('de', 'Alemania', 'Germany'),
  c('om', 'Omán', 'Oman'),
  c('kw', 'Kuwait', 'Kuwait'),
  c('na', 'Namibia', 'Namibia'),

  // UNWOMEN
  c('br', 'Brasil', 'Brazil'),
  c('cd', 'República Democrática del Congo', 'Democratic Republic of the Congo'),
  c('ht', 'Haití', 'Haiti'),
  c('bd', 'Bangladés', 'Bangladesh'),
  c('ro', 'Rumanía', 'Romania'),
  c('mx', 'México', 'Mexico'),
  c('ml', 'Malí', 'Mali'),
  c('lk', 'Sri Lanka', 'Sri Lanka'),
  c('ph', 'Filipinas', 'Philippines'),
  c('bo', 'Bolivia', 'Bolivia'),
  c('mz', 'Mozambique', 'Mozambique'),
  c('be', 'Bélgica', 'Belgium'),

  // UNCCD
  c('ne', 'Níger', 'Niger'),
  c('et', 'Etiopía', 'Ethiopia'),
  c('mn', 'Mongolia', 'Mongolia'),
  c('ma', 'Marruecos', 'Morocco'),
  c('ke', 'Kenia', 'Kenya'),
  c('td', 'Chad', 'Chad'),

  // FAO
  c('sd', 'Sudán', 'Sudan'),
  c('ua', 'Ucrania', 'Ukraine'),
  c('lb', 'Líbano', 'Lebanon'),
  c('ps', 'Palestina', 'Palestine'),
  c('ar', 'Argentina', 'Argentina'),
  c('co', 'Colombia', 'Colombia'),
  c('cl', 'Chile', 'Chile'),

  // UNICEF
  c('af', 'Afganistán', 'Afghanistan'),
  c('so', 'Somalia', 'Somalia'),
  c('jo', 'Jordania', 'Jordan'),
  c('se', 'Suecia', 'Sweden'),
  c('iq', 'Irak', 'Iraq'),
];

export const countries: Record<string, Country> = Object.fromEntries(
  list.map((country) => [country.id, country])
);