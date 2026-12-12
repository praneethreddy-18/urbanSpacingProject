import React from 'react';
import { Star, Quote } from 'lucide-react';
import { Testimonial } from '@/types';
import { SafeImage } from '@/components/common/SafeImage';

export const TestimonialCard: React.FC<{ testimonial: Testimonial }> = ({ testimonial }) => {
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-[#EAE2D6] bg-white p-7 shadow-card">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-1 text-[#B08D57]">
            {Array.from({ length: testimonial.rating }).map((_, idx) => (
              <Star key={idx} className="w-4 h-4 fill-[#B08D57]" />
            ))}
          </div>
          <Quote className="w-6 h-6 text-[#D9CEBD]" />
        </div>
        <p className="text-sm leading-relaxed text-[#4A453F] italic">
          “{testimonial.quote}”
        </p>
      </div>

      <div className="mt-6 flex items-center gap-3.5 border-t border-[#F4EFE6] pt-5">
        <SafeImage
          src={testimonial.avatar}
          alt={testimonial.clientName}
          className="h-11 w-11 rounded-full object-cover border border-[#D9CEBD]"
        />
        <div>
          <div className="text-sm font-semibold text-[#1F1D1B]">{testimonial.clientName}</div>
          <div className="text-xs text-[#9C8E7D]">
            {testimonial.projectType} · {testimonial.location}
          </div>
        </div>
      </div>
    </div>
  );
};
