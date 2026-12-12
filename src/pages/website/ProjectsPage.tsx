import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { usePageTracking } from '@/hooks/usePageTracking';
import { ProjectCategory } from '@/types';
import { ProjectCard } from '@/components/website/ProjectCard';
import { RevealBlock, StaggerGrid, StaggerItem } from '@/components/common/MotionReveal';
import { FloatingWhatsAppButton } from '@/components/website/FloatingWhatsAppButton';
import { EmptyState } from '@/components/common/EmptyState';

const categories: ('All Projects' | ProjectCategory)[] = [
  'All Projects',
  'Residential',
  'Modular Kitchen',
  'Living Room',
  'Bedroom',
  'Commercial',
];

export const ProjectsPage: React.FC = () => {
  usePageTracking('Portfolio / Projects', '/projects');
  const { projects, trackEvent } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<'All Projects' | ProjectCategory>(
    'All Projects'
  );
  const [searchQuery, setSearchQuery] = useState('');

  const handleCategoryChange = (cat: 'All Projects' | ProjectCategory) => {
    setSelectedCategory(cat);
    trackEvent({
      eventType: 'category_filter',
      pageName: 'Portfolio / Projects',
      pagePath: '/projects',
      title: `Filtered projects by ${cat}`,
      details: `Selected portfolio category: ${cat}`,
    });
  };

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const matchesCat =
        selectedCategory === 'All Projects' || p.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [projects, searchQuery, selectedCategory]);

  return (
    <div className="bg-[#FAF8F5]">
      <section className="border-b border-[#EAE2D6] bg-[#F4EFE6] py-16">
        <RevealBlock className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#9A7B4F]">
            Selected Works
          </span>
          <h1 className="mt-2 font-serif text-5xl sm:text-6xl font-medium text-[#1F1D1B]">
            Project Portfolio
          </h1>
          <p className="mt-3 max-w-2xl text-base text-[#4A453F]">
            Explore completed luxury apartments, minimalist villas, bespoke modular kitchens, and executive workspaces across Telangana.
          </p>

          <div className="mt-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategoryChange(cat)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                    selectedCategory === cat
                      ? 'bg-[#1F1D1B] text-[#FAF8F5]'
                      : 'border border-[#D9CEBD] bg-white text-[#4A453F] hover:border-[#9A7B4F]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="w-4 h-4 text-[#9C8E7D] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by city or project..."
                className="w-full rounded-full border border-[#D9CEBD] bg-white pl-10 pr-4 py-2.5 text-xs text-[#1F1D1B] focus:border-[#9A7B4F] focus:outline-none"
              />
            </div>
          </div>
        </RevealBlock>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {filteredProjects.length === 0 ? (
          <EmptyState
            title="No matching projects found"
            description="Try selecting a different category or clearing your location search filter."
            action={
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All Projects');
                  setSearchQuery('');
                }}
                className="rounded-full bg-[#1F1D1B] px-5 py-2 text-xs font-semibold text-white"
              >
                Reset Filters
              </button>
            }
          />
        ) : (
          <StaggerGrid
            key={selectedCategory + searchQuery}
            className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3"
          >
            {filteredProjects.map((project) => (
              <StaggerItem key={project.id}>
                <ProjectCard project={project} />
              </StaggerItem>
            ))}
          </StaggerGrid>
        )}
      </section>

      <FloatingWhatsAppButton pageTitle="Portfolio / Projects" pagePath="/projects" />
    </div>
  );
};
