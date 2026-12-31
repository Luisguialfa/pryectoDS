import { StyleSheet, Text, View } from 'react-native';
import { useEstilosTema, type Colores } from '../tema';

// Círculo con la inicial del jugador. Se usa en el salón, en Ajustes y en el Perfil.
export default function Avatar({ nombre, tamano = 40 }: { nombre: string; tamano?: number }) {
  const estilos = useEstilosTema(crearEstilos);
  return (
    <View style={[estilos.circulo, { width: tamano, height: tamano, borderRadius: tamano / 2 }]}>
      <Text allowFontScaling={false} style={[estilos.inicial, { fontSize: tamano * 0.45 }]}>
        {nombre.trim().charAt(0).toUpperCase() || '?'}
      </Text>
    </View>
  );
}

function crearEstilos(colores: Colores) {
  return StyleSheet.create({
    circulo: { alignItems: 'center', justifyContent: 'center', backgroundColor: colores.primario },
    inicial: { fontWeight: '700', color: colores.sobrePrimario },
  });
}
