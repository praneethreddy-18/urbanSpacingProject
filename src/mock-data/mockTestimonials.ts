import { Testimonial } from '@/types';

export const initialTestimonials: Testimonial[] = [
  {
    id: 'tst-1',
    clientName: 'Vikramaditya & Meera Rao',
    location: 'Jubilee Hills, Hyderabad',
    projectType: 'Full Home Interiors (3,850 sq.ft)',
    rating: 5,
    quote:
      'URBAN SPACING INTERIORS translated our vague vision of warm minimalism into a home that feels calm every single hour of the day. Their 3D renders matched the final execution down to the marble veining and brass shadow gaps.',
    avatar:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    isActive: true,
    showOnHomepage: true,
  },
  {
    id: 'tst-2',
    clientName: 'Dr. Siddharth Reddy',
    location: 'Bhagyanagar, Karimnagar',
    projectType: 'Minimalist Villa Interiors',
    rating: 5,
    quote:
      'What stood out was their transparent budgeting and site discipline. Even for an outstation villa project in Karimnagar, their engineers delivered on schedule with zero compromises on joinery quality.',
    avatar:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    isActive: true,
    showOnHomepage: true,
  },
  {
    id: 'tst-3',
    clientName: 'Ananya Deshmukh',
    location: 'Gachibowli, Hyderabad',
    projectType: 'Modular Kitchen & Living Room',
    rating: 5,
    quote:
      'My modular kitchen is now everyone’s favorite corner of our apartment. The hidden appliance pantry and island storage completely transformed how we cook and host friends.',
    avatar:
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80',
    isActive: true,
    showOnHomepage: true,
  },
  {
    id: 'tst-4',
    clientName: 'Karthikeya Infra Group',
    location: 'Hanamkonda, Warangal',
    projectType: 'Corporate Office Interiors (5,200 sq.ft)',
    rating: 5,
    quote:
      'Our new headquarters reflects the exact architectural credibility we wanted to project to institutional clients. Acoustic comfort and lighting ergonomics are phenomenal.',
    avatar:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
    isActive: true,
    showOnHomepage: false,
  },
];
