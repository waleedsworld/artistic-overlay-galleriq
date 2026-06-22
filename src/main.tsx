import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { registerAnalyticsSink } from '@/lib/ab-testing'

// In development, mirror A/B assignment and conversion events to the console so
// experiments are easy to observe. Production builds ship without this sink;
// events still flow to `window.dataLayer` for a real analytics integration.
if (import.meta.env.DEV) {
  registerAnalyticsSink((event) => {
    console.debug('[ab]', event.type, event.experimentId ?? event.name, event);
  });
}

createRoot(document.getElementById("root")!).render(<App />);
