// Temperatura simulada, sensores de puertas y agente de aprendizaje por refuerzo (Q-learning)
let temperatura = 24, pendiente = null;
const Q = JSON.parse(localStorage.getItem('q') || '{}');
const el = id => document.getElementById(id);

setInterval(() => {
  const ventiladores = Object.values(CASA).filter(a => a.Ventilador?.on).length;
  temperatura += (28 - ventiladores * 3 - temperatura) * 0.03;
  el('temp').textContent = temperatura.toFixed(1);
  const abiertas = Object.keys(CASA).filter(a => CASA[a].Puerta?.on);
  el('sensor').textContent = abiertas.length ? `🔓 Puerta abierta: ${abiertas.join(', ')}` : '🔒 Puertas cerradas';
}, 1000);

// Estado: ambiente y calor. Acción: sugerir el ventilador. Recompensa: tu respuesta.
setInterval(() => {
  const v = CASA[ambienteActual].Ventilador;
  if (!v || v.on || pendiente) return;
  const estado = `${ambienteActual}|${temperatura > 25 ? 'calor' : 'templado'}`;
  const valor = Q[estado] ?? (temperatura > 25 ? 0.5 : -0.1);
  if (valor <= 0 && Math.random() > 0.1) return; // exploración 10 %
  pendiente = { estado, valor, ambiente: ambienteActual };
  el('pregunta').textContent = `¿Enciendo el ventilador (${ambienteActual})?`;
  el('sugerencia').hidden = false;
}, 20000);

function responder(recompensa) {
  const { estado, valor, ambiente } = pendiente;
  Q[estado] = valor + 0.5 * (recompensa - valor);
  localStorage.setItem('q', JSON.stringify(Q));
  if (recompensa > 0) {
    Object.assign(CASA[ambiente].Ventilador, { on: true });
    registrar(`${ambiente}: ventilador encendido por el agente`);
    dibujarCasa();
  }
  pendiente = null;
  el('sugerencia').hidden = true;
}
el('si').onclick = () => responder(1);
el('no').onclick = () => responder(-1);
