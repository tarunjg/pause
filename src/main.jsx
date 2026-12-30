import React from 'react';
import ReactDOM from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import router from './router';
import { SubscribeProvider } from './newsletter/SubscribeDialog';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <SubscribeProvider>
      <RouterProvider router={router} />
    </SubscribeProvider>
    <Analytics />
    <SpeedInsights />
  </React.StrictMode>,
);
