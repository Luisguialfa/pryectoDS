import { textos, type Idioma } from '@salon/compartido';
import { useIdioma } from './ControladorIdioma';

const idiomas = Object.keys(textos) as Idioma[];

export default function SelectorIdioma() {
  const { idioma, t, cambiarIdioma } = useIdioma();

  return (
    <label className="selector-idioma">
      {t.idioma}
      <select value={idioma} onChange={(evento) => cambiarIdioma(evento.target.value as Idioma)}>
        {idiomas.map((clave) => (
          <option key={clave} value={clave}>{textos[clave].nombreIdioma}</option>
        ))}
      </select>
    </label>
  );
}
