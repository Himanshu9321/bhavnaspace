/**
 * Homepage / shared service cards.
 * Sourced from existing studio copy on the services page and homepage —
 * no invented claims or statistics.
 */
export type Service = {
  id: string;
  number: string;
  title: string;
  description: string;
  tag: string;
  href: string;
};

export const services: Service[] = [
  {
    id: 'residential',
    number: '01',
    title: 'Residential Interior Architecture',
    description:
      'Holistic residential transformations from spatial re-planning to bespoke cabinetry, custom finishes, lighting architecture, and ambient curation.',
    tag: 'Complete Homes',
    href: '/services/',
  },
  {
    id: 'spatial',
    number: '02',
    title: 'Spatial Planning & Circulation',
    description:
      'Optimizing flow, natural light orientation, volumetric balance, and architectural circulation to create natural ease in everyday routines.',
    tag: 'Spatial Layouts',
    href: '/services/',
  },
  {
    id: 'furniture',
    number: '03',
    title: 'Bespoke Furniture & Custom Joinery',
    description:
      'Curated furniture procurement and studio-designed joinery tailored to the specific proportions and tactile palette of your home.',
    tag: 'Custom Made',
    href: '/furniture/',
  },
  {
    id: 'materials',
    number: '04',
    title: 'Material Direction & Lighting',
    description:
      'Architectural lighting design, tactile material palettes, stone selection, and handcrafted surface finishes that compose a calm atmosphere.',
    tag: 'Atmosphere',
    href: '/services/',
  },
  {
    id: 'turnkey',
    number: '05',
    title: 'Turnkey Execution & Styling Oversight',
    description:
      'Rigorous on-site material coordination, vendor management, artisan collaboration, and final styling to ensure uncompromising quality.',
    tag: 'Project Oversight',
    href: '/services/',
  },
];
