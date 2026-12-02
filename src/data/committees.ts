import type { Committee } from '../types';

const n = (en: string, es: string) => ({ en, es });

export const committees: Committee[] = [
   {
    id: 'IAEA', // cámbialo por un id corto, sin espacios
    name: 'International Atomic Energy Agency.',
    short:'IAEA',
    lang: 'en',
    color: '#447604',
    topics: ['The Strait of Hormuz Energy Crisis: energetical resilience in critical times.', 
            'Safeguarding the Nuclear Frontier: The line Between Peaceful Nuclear Development'+
            ' and Military Capability.'],
    delegations: [
      'us', 'ir', 'ru', 'cn', 'il', 'fr', 'gb', 'qa', 'in', 'pk',
      'ae', 'jp', 'za', 'de', 'kr', 'sa', 'ca', 'tr', 'om', 'kw',
    ],
  },
  {
    id: 'UNWOMEN', // cámbialo por un id corto, sin espacios
    name: 'United Nations Entity for Gender Equality and the Empowerment of Women.',
    short:'UNWomen',
    lang: 'en',
    color: '#5E548E',
    topics: ['Advancing Gender Equality in STEM: Education, Employment and Empowerment.', 
            'Women in the healthcare system: assessing the protection of reproductive'+
            ' health rights.'],
    delegations: [
      'pk', 'no', 'in', 'us', 'cn', 'br', 'sa', 'cd', 'jp', 'eg', 'ht', 'bd', 'ca',
      'es', 'gb', 'ro', 'mx', 'ml', 'za', 'lk', 'kr', 'ph', 'bo', 'mz', 'be',
    ],
    names: {
      pk: n('Islamic Republic of Pakistan', 'República Islámica del Pakistán'),
      no: n('Kingdom of Norway', 'Reino de Noruega'),
      in: n('Republic of India', 'República de la India'),
      us: n('United States of America', 'Estados Unidos de América'),
      cn: n("People's Republic of China", 'República Popular China'),
      br: n('Federative Republic of Brazil', 'República Federativa del Brasil'),
      sa: n('Kingdom of Saudi Arabia', 'Reino de Arabia Saudita'),
      cd: n('Democratic Republic of the Congo', 'República Democrática del Congo'),
      eg: n('Arab Republic of Egypt', 'República Árabe de Egipto'),
      ht: n('Republic of Haiti', 'República de Haití'),
      bd: n("People's Republic of Bangladesh", 'República Popular de Bangladés'),
      es: n('Kingdom of Spain', 'Reino de España'),
      mx: n('United Mexican States', 'Estados Unidos Mexicanos'),
      ml: n('Republic of Mali', 'República de Malí'),
      za: n('Republic of South Africa', 'República de Sudáfrica'),
      lk: n('Democratic Socialist Republic of Sri Lanka', 'República Socialista Democrática de Sri Lanka'),
      kr: n('Republic of Korea', 'República de Corea'),
      ph: n('Republic of the Philippines', 'República de Filipinas'),
      bo: n('Plurinational State of Bolivia', 'Estado Plurinacional de Bolivia'),
      mz: n('Republic of Mozambique', 'República de Mozambique'),
      be: n('Kingdom of Belgium', 'Reino de Bélgica'),
    },
  },
  {
    id: 'UNCCD', // cámbialo por un id corto, sin espacios
    name: 'United Nations Convention to Combat Desertification.',
    short:'UNCCD',
    lang: 'en',
    color: '#F18805',
    topics: ['Promotion of Emerging Technologies For Land Restoration', 
            'Addressing The Impact Of Land Degradation And Climate Induced-Migration on'+
            ' Regional Stability And International Security'],
    delegations: [
      'cn', 'in', 'us', 'sa', 'ne', 'jp', 'br', 'pk', 'ng', 'ae', 'tr', 'et', 'mx',
      'id', 'mn', 'es', 'de', 'ma', 'ke', 'ir', 'fr', 'eg', 'za', 'td', 'au',
    ],
  },
  {
    id: 'IMO', // cámbialo por un id corto, sin espacios
    name: 'International Maritime Organization.',
    short:'IMO',
    lang: 'en',
    color: '#00A7E1',
    topics: ['Protection of Vital Maritime Routes: The evacuation of Stranded Seafarers and'+
            ' Crew Safety in Armed Conflicts.', 
            'Under the sea infrastructure: Assesing the enviromental and frontier issues with'+
            ' public and private investors.'],
    delegations: [
      'us', 'cn', 'ru', 'in', 'gb', 'jp', 'fr', 'kr', 'no', 'ca', 'sa', 'eg', 'tr',
      'dk', 'gr', 'es', 'id', 'pa', 'mh', 'sg', 'ng', 'au', 'ye', 'nl', 'fj',
    ],
  },
  {
    id: 'FAO', // cámbialo por un id corto, sin espacios
    name: 'Organización de las Naciones Unidas para la Alimentación y la Agricultura',
    short:'FAO',
    lang: 'es',
    color: '#D5AC4E',
    topics: ['El hambre como arma de guerra: garantizar la seguridad alimentaria en tiempos de crisis.', 
            'Tecnologías nucleares para la seguridad alimentaria y la agricultura sostenible: acceso,'+
            ' bioseguridad y gobernanza internacional.'],
    delegations: [
      'ru', 'sd', 'ua', 'om', 'lb', 'us', 'cn', 'ps', 'fr', 'gb', 'br', 'de', 'eg',
      'ye', 'in', 'jp', 'mx', 'ar', 'tr', 'et', 'ng', 'bd', 'pk', 'co', 'cl',
    ],
  },
  {
    id: 'UNICEF', // cámbialo por un id corto, sin espacios
    name: 'Fondo de las Naciones Unidas para la Infancia',
    short:'UNICEF',
    lang: 'es',
    color: '#FF1053',
    topics: ['La radicalización de la juventud: extremismo político y violencia.', 
            'El matrimonio infantil: protección de la infancia frente a prácticas tradicionales'],
    delegations: [
      'us', 'cn', 'ru', 'af', 'pk', 'de', 'fr', 'ng', 'so', 'gb', 'ne', 'jo', 'in',
      'ir', 'id', 'sa', 'se', 'jp', 'br', 'za', 'ml', 'iq', 'eg', 'mx', 'ca',
    ],
    names: {
      us: n('United States of America', 'Estados Unidos de América'),
      cn: n("People's Republic of China", 'República Popular China'),
      ru: n('Russian Federation', 'Federación de Rusia'),
      af: n('Islamic Emirate of Afghanistan', 'Emirato Islámico de Afganistán'),
      pk: n('Islamic Republic of Pakistan', 'República Islámica de Pakistán'),
      de: n('Federal Republic of Germany', 'República Federal de Alemania'),
      fr: n('French Republic', 'República Francesa'),
      ng: n('Federal Republic of Nigeria', 'República Federal de Nigeria'),
      so: n('Federal Republic of Somalia', 'República Federal de Somalia'),
      gb: n('United Kingdom of Great Britain and Northern Ireland', 'Reino Unido de Gran Bretaña e Irlanda del Norte'),
      ne: n('Republic of the Niger', 'República de Níger'),
      jo: n('Hashemite Kingdom of Jordan', 'Reino Hachemita de Jordania'),
      in: n('Republic of India', 'República de la India'),
      ir: n('Islamic Republic of Iran', 'República Islámica de Irán'),
      id: n('Republic of Indonesia', 'República de Indonesia'),
      sa: n('Kingdom of Saudi Arabia', 'Reino de Arabia Saudita'),
      se: n('Kingdom of Sweden', 'Reino de Suecia'),
      br: n('Federative Republic of Brazil', 'República Federativa de Brasil'),
      za: n('Republic of South Africa', 'República de Sudáfrica'),
      ml: n('Republic of Mali', 'República de Mali'),
      iq: n('Republic of Iraq', 'República de Irak'),
      eg: n('Arab Republic of Egypt', 'República Árabe de Egipto'),
      mx: n('United Mexican States', 'Estados Unidos Mexicanos'),
    },
  },
  
];