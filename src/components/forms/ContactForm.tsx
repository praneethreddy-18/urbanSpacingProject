import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { CheckCircle2, Send } from 'lucide-react';
import { useApp } from '@/context/AppContext';

interface ContactFormValues {
  fullName: string;
  phone: string;
  email: string;
  city: string;
  interestedService: string;
  message: string;
}

export const ContactForm: React.FC = () => {
  const { services, submitConsultationLead, showToast } = useApp();
  const [sentLeadId, setSentLeadId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    defaultValues: {
      city: 'Hyderabad',
      interestedService: 'Floor Plans',
    },
  });

  const onSubmit = async (data: ContactFormValues) => {
    await new Promise((r) => setTimeout(r, 300));
    const lead = submitConsultationLead({
      fullName: data.fullName,
      phone: data.phone,
      email: data.email,
      city: data.city,
      propertyType: 'General Inquiry',
      interestedService: data.interestedService,
      budget: 'To Be Discussed',
      preferredDate: new Date().toISOString().slice(0, 10),
      preferredTime: '11:00 AM – 1:00 PM',
      projectDescription: data.message,
      leadSource: 'Contact Us Form',
    });
    setSentLeadId(lead.leadId);
    showToast('Inquiry received', `Lead ${lead.leadId} synced to studio CRM.`);
    reset();
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="rounded-3xl border border-[#EAE2D6] bg-white p-6 sm:p-8 shadow-card space-y-5"
    >
      <div>
        <h3 className="font-serif text-2xl font-semibold text-[#1F1D1B]">
          Send a Direct Studio Inquiry
        </h3>
        <p className="mt-1 text-sm text-[#4A453F]">
          Have floor plans or timeline questions? Our client advisory desk responds within 2 hours.
        </p>
      </div>

      {sentLeadId && (
        <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
          <div>
            <p className="font-semibold">Message Received · Reference {sentLeadId}</p>
            <p className="mt-0.5 text-emerald-800/85">
              Your inquiry has been logged in our system and connected to your current visitor session.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A453F] mb-1">
            Full Name *
          </label>
          <input
            type="text"
            placeholder="Your name"
            {...register('fullName', { required: 'Name is required' })}
            className="w-full rounded-xl border border-[#D9CEBD] bg-[#FAF8F5]/60 px-4 py-2.5 text-sm focus:border-[#9A7B4F] focus:bg-white focus:outline-none"
          />
          {errors.fullName && <p className="text-xs text-rose-600 mt-1">{errors.fullName.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A453F] mb-1">
            Phone Number *
          </label>
          <input
            type="tel"
            placeholder="+91 98490 XXXXX"
            {...register('phone', { required: 'Phone is required' })}
            className="w-full rounded-xl border border-[#D9CEBD] bg-[#FAF8F5]/60 px-4 py-2.5 text-sm focus:border-[#9A7B4F] focus:bg-white focus:outline-none"
          />
          {errors.phone && <p className="text-xs text-rose-600 mt-1">{errors.phone.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A453F] mb-1">
            Email *
          </label>
          <input
            type="email"
            placeholder="you@domain.com"
            {...register('email', { required: 'Email is required' })}
            className="w-full rounded-xl border border-[#D9CEBD] bg-[#FAF8F5]/60 px-4 py-2.5 text-sm focus:border-[#9A7B4F] focus:bg-white focus:outline-none"
          />
          {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A453F] mb-1">
            Service Interest
          </label>
          <select
            {...register('interestedService')}
            className="w-full rounded-xl border border-[#D9CEBD] bg-[#FAF8F5]/60 px-4 py-2.5 text-sm focus:border-[#9A7B4F] focus:bg-white focus:outline-none"
          >
            {services.map((s) => (
              <option key={s.id} value={s.name}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A453F] mb-1">
          Your Message *
        </label>
        <textarea
          rows={4}
          placeholder="Tell us about your property location, approximate area, and timeline..."
          {...register('message', { required: 'Please enter a short message' })}
          className="w-full rounded-xl border border-[#D9CEBD] bg-[#FAF8F5]/60 px-4 py-2.5 text-sm focus:border-[#9A7B4F] focus:bg-white focus:outline-none"
        />
        {errors.message && <p className="text-xs text-rose-600 mt-1">{errors.message.message}</p>}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex items-center gap-2 rounded-full bg-[#1F1D1B] px-7 py-3 text-xs font-semibold uppercase tracking-widest text-white hover:bg-[#9A7B4F] transition"
      >
        <Send className="w-3.5 h-3.5" />
        {isSubmitting ? 'Sending...' : 'Send Inquiry'}
      </button>
    </form>
  );
};
