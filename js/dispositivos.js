// Cada artefacto: icono y comandos [encender/abrir, apagar/cerrar]
const luz = { icono: '💡', cmd: ['aplauso1', 'aplauso2'] };
const CASA = {
  Sala: { Luz: { ...luz }, Televisor: { icono: '📺', cmd: ['pulgar_arriba', 'pulgar_abajo'] },
          Ventilador: { icono: '🌀', cmd: ['palma', 'puno'] } },
  Cocina: { Luz: { ...luz }, Microondas: { icono: '🍲', cmd: ['ok', 'puno'] },
            Puerta: { icono: '🚪', cmd: ['dos_dedos', 'palma'] } },
  Dormitorio: { Luz: { ...luz }, Cortinas: { icono: '🪟', cmd: ['mano_derecha', 'mano_izquierda'] },
                Ventilador: { icono: '🌀', cmd: ['pulgar_arriba', 'pulgar_abajo'] } }
};
Object.assign(CASA, {
  Comedor: { Luz: { ...luz }, Ventilador: { icono: '🌀', cmd: ['palma', 'puno'] } },
  Baño: { Luz: { ...luz }, Ducha: { icono: '🚿', cmd: ['pulgar_arriba', 'pulgar_abajo'] } },
  Garaje: { Luz: { ...luz }, Puerta: { icono: '🚗', cmd: ['dos_dedos', 'palma'] } },
  Jardín: { Luz: { ...luz }, Riego: { icono: '💦', cmd: ['palma', 'puno'] } }
});
let ambienteActual = 'Sala';

function ejecutarComando(comando) {
  for (const [nombre, d] of Object.entries(CASA[ambienteActual])) {
    const i = d.cmd.indexOf(comando);
    if (i < 0) continue;
    const nuevo = i === 0;
    if (!!d.on === nuevo) continue;
    d.on = nuevo;
    d.cambio = true;
    const abre = nombre === 'Puerta' || nombre === 'Cortinas';
    const accion = abre ? (nuevo ? 'abrir' : 'cerrar') : (nuevo ? 'encender' : 'apagar');
    registrar(`${ambienteActual}: ${accion} ${nombre} (${comando})`);
  }
  dibujarCasa();
}

function regularLuz(valor) {
  const luz = CASA[ambienteActual].Luz;
  if (luz.on && Math.abs((luz.brillo ?? 1) - valor) < 0.08) return;
  luz.on = true; luz.brillo = valor;
  dibujarCasa();
}
