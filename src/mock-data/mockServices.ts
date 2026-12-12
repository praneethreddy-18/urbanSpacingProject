import { InteriorService } from '@/types';

export const initialServices: InteriorService[] = [
  {
    id: 'srv-floor-plans',
    slug: 'floor-plans',
    name: 'Floor Plans',
    shortTagline:
      'Precision 2D architectural floor plans engineered for spatial flow, natural light & Vaastu.',
    description:
      'Detailed scaled architectural floor plans that establish the structural backbone of your interior space—covering wall-partition reconfigurations, ergonomic circulation pathways, daylight orientation, and service-core zoning before any execution begins.',
    heroImage: '/images/services/floor-plans.jpg',
    gallery: [
      '/images/services/floor-plans.jpg',
      'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=1200&q=80',
    ],
    designFeatures: [
      'Laser-measured existing site surveys translated into accurate AutoCAD base drawings',
      'Proposed civil demolition, partition addition, and door/window realignment plans',
      'Vaastu-aligned room zoning and cross-ventilation optimization',
      'Area-by-area square footage breakdown with clear structural reference grid',
    ],
    benefits: [
      'Eliminates spatial bottlenecks and wasted corridor areas early',
      'Provides unambiguous technical clarity for civil & MEP contractors',
      'Speeds up municipal/society interior modification approvals',
      'Sets a reliable foundation for furniture, ceiling, and lighting layouts',
    ],
    startingBudget: 'Custom Design Fee',
    typicalTimeline: '5 – 10 Days',
    isActive: true,
    views: 3420,
    inquiries: 148,
  },
  {
    id: 'srv-furniture-layouts',
    slug: 'furniture-layouts',
    name: 'Furniture Layouts',
    shortTagline:
      'Ergonomic furniture placement & scaled proportion planning for effortless daily living.',
    description:
      'Thoughtfully proportioned 2D furniture arrangement plans that balance conversation zones, storage capacity, walking clearances, and visual sightlines—tailored specifically to your lifestyle and room geometry.',
    heroImage: '/images/services/furniture-layouts.jpg',
    gallery: [
      '/images/services/furniture-layouts.jpg',
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80',
    ],
    designFeatures: [
      'Exact scaled dimensions for seating, dining tables, beds, consoles & wardrobes',
      'Ergonomic passage clearances (900mm+ primary pathways & door-swing envelopes)',
      'Custom loose-furniture vs. built-in storage placement optimization',
      'Multiple layout options per room to compare hosting and daily utility',
    ],
    benefits: [
      'Prevents oversized furniture mistakes before purchasing or fabricating',
      'Maximizes usable floor area and storage capacity without visual clutter',
      'Aligns electrical sockets, TV consoles, and bedside switches to exact furniture positions',
      'Ensures harmonious balance between social zones and private corners',
    ],
    startingBudget: 'Custom Design Fee',
    typicalTimeline: '5 – 10 Days',
    isActive: true,
    views: 2890,
    inquiries: 124,
  },
  {
    id: 'srv-3d-visualisations',
    slug: '3d-visualisations',
    name: '3D Visualisations',
    shortTagline:
      'Photorealistic 3D interior renders showcasing textures, lighting & atmosphere before execution.',
    description:
      'High-definition 3D architectural visualisations that let you step inside every room before site work starts—previewing natural daylight vs. evening mood lighting, marble veins, veneer grains, fabric upholstery, and hardware finishes with real-world accuracy.',
    heroImage: '/images/services/3d-visualisations.jpg',
    gallery: [
      '/images/services/3d-visualisations.jpg',
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
    ],
    designFeatures: [
      'Photorealistic multi-angle 3D perspective views for every designed space',
      'Physically accurate material mapping for stone, fluted wood, metal & laminates',
      'Warm ambient, cove, and accent artificial lighting simulations',
      'Iterative design review rounds to refine colors and finishes confidently',
    ],
    benefits: [
      'See 100% of the final aesthetic clearly before ordering materials or carpentry',
      'Avoids costly mid-site rework and finish mismatches',
      'Enables confident family or stakeholder sign-off on palette & styling',
      'Bridges the gap between technical drawings and finished reality',
    ],
    startingBudget: 'Per Sq.Ft / Room Package',
    typicalTimeline: '10 – 18 Days',
    isActive: true,
    views: 2650,
    inquiries: 112,
  },
  {
    id: 'srv-production-drawings',
    slug: 'production-drawings',
    name: 'Production Drawings',
    shortTagline:
      'Millimeter-accurate GFC working drawings for carpenters, electricians, plumbers & site teams.',
    description:
      'Comprehensive Good-For-Construction (GFC) production drawing packages detailing internal wardrobe carcasses, kitchen cabinetry sections, stone cladding joinery, electrical looping, and plumbing rough-in coordinates for flawless site execution.',
    heroImage: '/images/services/production-drawings.jpg',
    gallery: [
      '/images/services/production-drawings.jpg',
      'https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1200&q=80',
    ],
    designFeatures: [
      'Detailed carpentry elevations, internal drawer divisions & hardware callouts',
      'Electrical switchboard heights, power load circuits & automation conduit layouts',
      'Kitchen & bathroom plumbing, tile drop-downs, and granite cutting templates',
      'Joinery blow-up details showing laminate, veneer & brass inlay junctions',
    ],
    benefits: [
      'Empowers factory modular units or site carpenters to execute without guesswork',
      'Keeps electrical, HVAC, plumbing, and millwork teams synchronized',
      'Establishes precise material quantities for transparent contractor billing',
      'Ensures the built site matches the approved 3D visualisations millimeter for millimeter',
    ],
    startingBudget: 'Complete Technical Set',
    typicalTimeline: '10 – 15 Days',
    isActive: true,
    views: 1980,
    inquiries: 79,
  },
  {
    id: 'srv-false-ceiling-designs',
    slug: 'false-ceiling-designs',
    name: 'False Ceiling Designs',
    shortTagline:
      'Sculpted gypsum & POP ceilings with layered cove LEDs, concealed tracks & HVAC coordination.',
    description:
      'Architectural ceiling and illumination designs that elevate room volume, hide unsightly structural beams and AC ducts cleanly, and orchestrate warm indirect coves, recessed spotlights, and magnetic track scenes.',
    heroImage: '/images/services/false-ceiling-designs.jpg',
    gallery: [
      '/images/services/false-ceiling-designs.jpg',
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1200&q=80',
    ],
    designFeatures: [
      'Reflected Ceiling Plans (RCP) with exact drop levels, cove recesses & shadow gaps',
      'Coordinated placements for cassette/ductable AC vents, fans, and curtain pelmets',
      'Layered lighting design mixing 3000K warm coves, trimless spots & statement chandeliers',
      'Acoustic gypsum, wooden rafter accents, and flush magnetic profile tracks',
    ],
    benefits: [
      'Preserves perceived ceiling height while concealing wiring and beams neatly',
      'Creates glare-free ambient illumination tailored to day and evening moods',
      'Eliminates conflicts between AC diffusers, ceiling fans, and light fixtures',
      'Gives site ceiling contractors clear level benchmarks and cutout measurements',
    ],
    startingBudget: 'Design & RCP Layout',
    typicalTimeline: '5 – 10 Days',
    isActive: true,
    views: 2140,
    inquiries: 93,
  },
];
