import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { ControladorIdioma } from './idioma/ControladorIdioma';
import './estilos.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ControladorIdioma>
      <App />
    </ControladorIdioma>
  </StrictMode>,
);
