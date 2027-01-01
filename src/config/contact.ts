import type { ContactConfig } from '@/types/portfolio';

export const contactConfig: ContactConfig = {
  headline: 'HAVE SOMETHING INTERESTING IN MIND?',
  formspreeEndpoint: 'https://formspree.io/f/xvzyywvo',
  fields: {
    name: {
      label: 'Your Name',
      placeholder: 'Your name',
    },
    email: {
      label: 'Your Email',
      placeholder: 'you@example.com',
    },
    message: {
      label: 'Tell me about your project',
      placeholder: 'A few details about what you are building...',
    },
  },
  messages: {
    submitLabel: 'Send Message',
    submittingLabel: 'Sending...',
    success: "Your message has been sent successfully. I'll get back to you soon.",
    error: 'Something went wrong while sending your message. Please try again or email directly.',
    unconfigured: 'Form endpoint is not configured yet. Please reach out via email directly.',
  },
  resumeLabel: 'Download Resume',
  resumeUnavailableHint: 'Resume available upon request until published.',
};
