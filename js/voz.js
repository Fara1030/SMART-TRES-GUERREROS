// Comandos de voz para cambiar de ambiente: "sala", "cocina", "ir al baño", "dormitorio"...
const AMBIENTES_VOZ = { sala: 'Sala', cocina: 'Cocina', dormitorio: 'Dormitorio', cuarto: 'Dormitorio',
  habitacion: 'Dormitorio', comedor: 'Comedor', bano: 'Baño', garaje: 'Garaje', cochera: 'Garaje', jardin: 'Jardín' };

async function iniciarVoz() {
  const Reconocedor = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Reconocedor) throw new Error('usa Chrome o Edge');
  const r = new Reconocedor();
  r.lang = 'es-PE'; r.continuous = true; r.interimResults = true;
  r.onresult = e => {
    const frase = e.results[e.results.length - 1][0].transcript.toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const clave = Object.keys(AMBIENTES_VOZ).find(k => new RegExp(`\\b${k}\\b`).test(frase));
    if (!clave || AMBIENTES_VOZ[clave] === ambienteActual) return;
    ambienteActual = AMBIENTES_VOZ[clave];
    dibujarCasa();
    registrar(`Voz: ir a ${ambienteActual} ("${frase.trim()}")`);
  };
  let activo = true;
  r.onerror = e => { if (e.error === 'not-allowed') activo = false; };
  r.onend = () => { if (activo) r.start(); };
  r.start();
}
