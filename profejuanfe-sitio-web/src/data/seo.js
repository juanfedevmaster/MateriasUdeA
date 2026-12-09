const BASE = 'https://profejuanfe.dev'
const OG_IMAGE = `${BASE}/assets/img/og-image.png`

export const SEO = {
  '/': {
    title: 'Materias — Ingeniería de Sistemas',
    description:
      'Material de clase de Ingeniería de Sistemas (UdeA): Técnicas de Programación, Calidad de Software, Arquitectura de Software y Análisis y Diseño 2.',
    canonical: `${BASE}/`,
    ogType: 'website',
    ogTitle: 'Materias — Juan Felipe Quintana Gómez',
    ogDescription:
      'Material de clase de Ingeniería de Sistemas (UdeA): Técnicas de Programación, Calidad de Software, Arquitectura de Software y Análisis y Diseño 2.',
    ogUrl: `${BASE}/`,
    ogImage: OG_IMAGE,
    twitterCard: 'summary_large_image',
    twitterTitle: 'Materias — Juan Felipe Quintana Gómez',
    twitterDescription:
      'Material de clase de Ingeniería de Sistemas (UdeA): Técnicas de Programación, Calidad de Software, Arquitectura de Software y Análisis y Diseño 2.',
    twitterImage: OG_IMAGE,
  },
  '/perfil-del-profesor/': {
    title: 'Perfil del Profesor — Juan Felipe Quintana Gómez',
    description:
      'Senior Technical Consultant (Azure, .NET, arquitecturas orientadas a eventos) y profesor de Ingeniería de Sistemas en la Universidad de Antioquia.',
    canonical: `${BASE}/perfil-del-profesor/`,
    ogType: 'website',
    ogTitle: 'Perfil del Profesor — Juan Felipe Quintana Gómez',
    ogDescription:
      'Senior Technical Consultant (Azure, .NET, arquitecturas orientadas a eventos) y profesor de Ingeniería de Sistemas en la Universidad de Antioquia.',
    ogUrl: `${BASE}/perfil-del-profesor/`,
    ogImage: OG_IMAGE,
    twitterCard: 'summary_large_image',
    twitterTitle: 'Perfil del Profesor — Juan Felipe Quintana Gómez',
    twitterDescription:
      'Senior Technical Consultant (Azure, .NET, arquitecturas orientadas a eventos) y profesor de Ingeniería de Sistemas en la Universidad de Antioquia.',
    twitterImage: OG_IMAGE,
  },
  '/tecnicas-de-programacion/': {
    title: 'Técnicas de Programación — Presentaciones',
    description:
      'Presentaciones semanales del curso Técnicas de Programación, Ingeniería de Sistemas, Universidad de Antioquia.',
    canonical: `${BASE}/tecnicas-de-programacion/`,
    ogType: 'website',
    ogTitle: 'Técnicas de Programación — Presentaciones',
    ogDescription:
      'Presentaciones semanales del curso Técnicas de Programación, Ingeniería de Sistemas, Universidad de Antioquia.',
    ogUrl: `${BASE}/tecnicas-de-programacion/`,
    ogImage: OG_IMAGE,
    twitterCard: 'summary_large_image',
    twitterTitle: 'Técnicas de Programación — Presentaciones',
    twitterDescription:
      'Presentaciones semanales del curso Técnicas de Programación, Ingeniería de Sistemas, Universidad de Antioquia.',
    twitterImage: OG_IMAGE,
  },
  '/calidad-de-software/': {
    title: 'Calidad de Software — Presentaciones',
    description:
      'Presentaciones semanales del curso Calidad de Software, Ingeniería de Sistemas, Universidad de Antioquia.',
    canonical: `${BASE}/calidad-de-software/`,
    ogType: 'website',
    ogTitle: 'Calidad de Software — Presentaciones',
    ogDescription:
      'Presentaciones semanales del curso Calidad de Software, Ingeniería de Sistemas, Universidad de Antioquia.',
    ogUrl: `${BASE}/calidad-de-software/`,
    ogImage: OG_IMAGE,
    twitterCard: 'summary_large_image',
    twitterTitle: 'Calidad de Software — Presentaciones',
    twitterDescription:
      'Presentaciones semanales del curso Calidad de Software, Ingeniería de Sistemas, Universidad de Antioquia.',
    twitterImage: OG_IMAGE,
  },
  '/arquitectura-de-software/': {
    title: 'Arquitectura de Software — Presentaciones',
    description:
      'Presentaciones del curso Arquitectura de Software, Ingeniería de Sistemas, Universidad de Antioquia.',
    canonical: `${BASE}/arquitectura-de-software/`,
    ogType: 'website',
    ogTitle: 'Arquitectura de Software — Presentaciones',
    ogDescription:
      'Presentaciones del curso Arquitectura de Software, Ingeniería de Sistemas, Universidad de Antioquia.',
    ogUrl: `${BASE}/arquitectura-de-software/`,
    ogImage: OG_IMAGE,
    twitterCard: 'summary_large_image',
    twitterTitle: 'Arquitectura de Software — Presentaciones',
    twitterDescription:
      'Presentaciones del curso Arquitectura de Software, Ingeniería de Sistemas, Universidad de Antioquia.',
    twitterImage: OG_IMAGE,
  },
  '/diseno-y-analisis-2/': {
    title: 'Análisis y Diseño 2 — Presentaciones',
    description:
      'Presentaciones del curso Análisis y Diseño 2, Ingeniería de Sistemas, Universidad de Antioquia.',
    canonical: `${BASE}/diseno-y-analisis-2/`,
    ogType: 'website',
    ogTitle: 'Análisis y Diseño 2 — Presentaciones',
    ogDescription:
      'Presentaciones del curso Análisis y Diseño 2, Ingeniería de Sistemas, Universidad de Antioquia.',
    ogUrl: `${BASE}/diseno-y-analisis-2/`,
    ogImage: OG_IMAGE,
    twitterCard: 'summary_large_image',
    twitterTitle: 'Análisis y Diseño 2 — Presentaciones',
    twitterDescription:
      'Presentaciones del curso Análisis y Diseño 2, Ingeniería de Sistemas, Universidad de Antioquia.',
    twitterImage: OG_IMAGE,
  },
  '/freetech-community/': {
    title: 'Backend con Spring Boot — FreeTech Community',
    description: 'Material y guías del curso de Backend con Spring Boot, FreeTech Community.',
    canonical: `${BASE}/freetech-community/`,
    ogType: 'website',
    ogTitle: 'Backend con Spring Boot — FreeTech Community',
    ogDescription: 'Material y guías del curso de Backend con Spring Boot, FreeTech Community.',
    ogUrl: `${BASE}/freetech-community/`,
    ogImage: OG_IMAGE,
    twitterCard: 'summary_large_image',
    twitterTitle: 'Backend con Spring Boot — FreeTech Community',
    twitterDescription: 'Material y guías del curso de Backend con Spring Boot, FreeTech Community.',
    twitterImage: OG_IMAGE,
  },
}

export const SEO_ROUTES = Object.keys(SEO)
