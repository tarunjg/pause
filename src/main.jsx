import React from 'react';
import ReactDOM from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import router from './router';
import { SubscribeProvider } from './newsletter/SubscribeDialog';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <SubscribeProvider>
      <RouterProvider router={router} />
    </SubscribeProvider>
  </React.StrictMode>,
);
