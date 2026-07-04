import React from 'react';
import ReactDOM from 'react-dom/client';
import { Providers } from './Providers';
import { AppRouter } from './Router';
import '@/styles/globals.css';

const rootElement = document.getElementById('app')!;
if (!rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <React.StrictMode>
      <Providers>
        <AppRouter />
      </Providers>
    </React.StrictMode>
  );
}
