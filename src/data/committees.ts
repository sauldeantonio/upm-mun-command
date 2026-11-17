import type { Committee } from '../types';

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
      
    ],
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
      
    ],
  },
  
];