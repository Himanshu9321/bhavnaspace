export type Testimonial = {
  id: string;
  quote: string;
  name: string;
  detail?: string;
};

/**
 * Real client testimonials only. Leave empty to hide the homepage section.
 * Do not invent quotes — add verified testimonials here when available.
 */
export const testimonials: Testimonial[] = [];
