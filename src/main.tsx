import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { PostHogProvider } from '@posthog/react';
import posthog from 'posthog-js';

import '@fontsource-variable/dm-sans';
import 'lenis/dist/lenis.css';
import '@/styles/global.css';
import '@/lib/gsap';

import App from './App';

console.log(
  'PostHog token present:',
  Boolean(import.meta.env.VITE_POSTHOG_PROJECT_TOKEN)
);

// Initialize PostHog
posthog.init(import.meta.env.VITE_POSTHOG_PROJECT_TOKEN, {
  api_host: import.meta.env.VITE_POSTHOG_HOST,
  person_profiles: 'identified_only',
});

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root element "#root" not found in document.');
}

createRoot(rootElement).render(
  <StrictMode>
    <PostHogProvider client={posthog}>
      <App />
    </PostHogProvider>
  </StrictMode>,
);