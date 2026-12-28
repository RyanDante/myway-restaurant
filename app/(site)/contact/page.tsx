import React from 'react';
import { ContactForm } from '@/components/forms/ContactForm';
import { RESTAURANT_INFO } from '@/lib/constants';
import { HOURS_SUMMARY } from '@/lib/hours';
import { GoldDivider } from '@/components/ui/GoldDivider';
import { SectionLabel } from '@/components/ui/SectionLabel';

export default function ContactPage() {
  return (
    <div className="py-24 px-6 max-w-7xl mx-auto w-full">
      {/* Title */}
      <div className="text-center mb-16">
        <SectionLabel>Concierge</SectionLabel>
        <h1 className="text-4xl font-bold uppercase tracking-wider text-white">
          Contact Us
        </h1>
        <GoldDivider variant="diamond" className="max-w-md mx-auto" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 max-w-4xl mx-auto">
        {/* Info Column */}
        <div className="space-y-8 bg-neutral-900 border border-neutral-800 p-8 rounded-lg">
          <h2 className="text-xl font-bold uppercase tracking-wider text-white">
            Get In Touch
          </h2>
          
          <div className="space-y-6">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-gold-500 mb-1">
                Location
              </h3>
              <p className="text-sm text-neutral-400 font-light">{RESTAURANT_INFO.address}</p>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-gold-500 mb-1">
                Hours of Operation
              </h3>
              {HOURS_SUMMARY.map(({ label, hours }) => (
                <p key={label} className="text-sm text-neutral-400 font-light">
                  {label}: {hours}
                </p>
              ))}
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-gold-500 mb-1">
                Direct Contact
              </h3>
              <p className="text-sm text-neutral-400 font-light">Phone: {RESTAURANT_INFO.phone}</p>
              <p className="text-sm text-neutral-400 font-light">Email: {RESTAURANT_INFO.email}</p>
            </div>
          </div>
        </div>

        {/* Form Column */}
        <div className="bg-neutral-900 border border-neutral-800 p-8 rounded-lg flex flex-col justify-center">
          <h2 className="text-xl font-bold uppercase tracking-wider text-white mb-6">
            Send Message
          </h2>
          
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
