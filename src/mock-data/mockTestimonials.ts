import { Testimonial } from '@/types';

export const initialTestimonials: Testimonial[] = [
  {
    id: 'tst-1',
    clientName: 'Vikramaditya & Meera Rao',
    location: 'Jubilee Hills, Hyderabad',
    projectType: 'Floor Plans & 3D Visualisations',
    rating: 5,
    quote:
      'URBAN SPACING INTERIORS translated our vision of warm minimalism into a home that feels calm every hour of the day. Their 3D visualisations matched the final execution down to the marble veining and brass shadow gaps.',
    avatar:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    isActive: true,
    showOnHomepage: true,
  },
  {
    id: 'tst-2',
    clientName: 'Dr. Siddharth Reddy',
    location: 'Kothapet, Hyderabad',
    projectType: 'Furniture Layouts & Production Drawings',
    rating: 5,
    quote:
      'What stood out was their millimeter-accurate GFC production drawings and site clarity. Our carpenters and lighting contractors executed the entire villa without a single rework.',
    avatar:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    isActive: true,
    showOnHomepage: true,
  },
  {
    id: 'tst-3',
    clientName: 'Ananya Deshmukh',
    location: 'Gachibowli, Hyderabad',
    projectType: 'False Ceiling Designs & Lighting',
    rating: 5,
    quote:
      'The sculpted gypsum false ceiling and warm 3000K cove illumination completely transformed our living and dining spaces while neatly hiding every AC duct.',
    avatar:
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80',
    isActive: true,
    showOnHomepage: true,
  },
];
