const SENAS = {
  aplauso1: '👏 Un aplauso', aplauso2: '👏👏 Dos aplausos', pulgar_arriba: '👍 Pulgar arriba',
  pulgar_abajo: '👎 Pulgar abajo', palma: '✋ Palma abierta', puno: '✊ Puño cerrado', ok: '👌 Gesto OK',
  dos_dedos: '✌️ Dos dedos', mano_derecha: '👉 Deslizar a la derecha', mano_izquierda: '👈 Deslizar a la izquierda'
};
const esAbre = n => n === 'Puerta' || n === 'Cortinas';

// Posición de cada artefacto dentro del ambiente: [izquierda %, arriba %]
const POS = { Luz: [50, 0], Ventilador: [22, 0], Televisor: [68, 30], Puerta: [84, 36], Cortinas: [12, 16],
  Microondas: [52, 36], Ducha: [72, 12], Riego: [55, 62] };
const POS_AMB = { Dormitorio: { Ventilador: [72, 0] }, Comedor: { Ventilador: [78, 0] },
  Garaje: { Puerta: [66, 20] }, Cocina: { Puerta: [86, 34] } };
// Muebles fijos: [emoji, izquierda %, abajo %, tamaño rem]
const MUEBLES = {
  Sala: [['🛋️', 24, 6, 4.2], ['🪴', 6, 6, 2.4], ['🖼️', 40, 50, 2]],
  Cocina: [['🧊', 8, 8, 3.6], ['🚰', 28, 8, 2.6]],
  Dormitorio: [['🛏️', 45, 6, 5.2], ['🪴', 93, 6, 2.2], ['🖼️', 30, 50, 2]],
  Comedor: [['🍽️', 45, 12, 3.2], ['🪑', 30, 6, 2.6], ['🪑', 60, 6, 2.6], ['🖼️', 15, 50, 2]],
  Baño: [['🚽', 22, 8, 3], ['🛁', 72, 8, 4], ['🪞', 40, 48, 2]],
  Garaje: [['🚗', 26, 10, 5], ['🧰', 94, 8, 2]],
  Jardín: [['🌳', 12, 14, 5], ['🌷', 32, 10, 2], ['🌷', 40, 10, 2], ['☀️', 88, 70, 2.5]]
};

function dibujarGuia() {
  document.getElementById('tituloGuia').textContent = `Señas: ${ambienteActual}`;
  document.getElementById('guia').innerHTML = Object.entries(CASA[ambienteActual]).flatMap(([n, d]) =>
    d.cmd.map((c, i) => `<tr><td>${SENAS[c]}</td><td>${esAbre(n) ? ['Abrir', 'Cerrar'][i] : ['Encender', 'Apagar'][i]} ${n.toLowerCase()}</td></tr>`)).join('');
}

function textoEstado(n, d) {
  if (n === 'Luz') return d.on ? 'Encendida' : 'Apagada';
  if (n === 'Cortinas') return d.on ? 'Abiertas' : 'Cerradas';
  return esAbre(n) ? (d.on ? 'Abierta' : 'Cerrada') : (d.on ? 'Encendido' : 'Apagado');
}

function dibujo(n, d) {
  const ic = `<span class="ic">${d.icono}</span>`;
  switch (n) {
    case 'Luz': return '<b class="cable"></b><span class="foco">💡</span>';
    case 'Televisor': return '<div class="tv"><i></i></div>';
    case 'Puerta': return '<div class="marco"><div class="hoja"><em></em></div></div>';
    case 'Cortinas': return '<div class="ventana"><div class="cortina"></div><div class="cortina"></div></div>';
    case 'Microondas': return '<div class="micro"><i></i><u></u></div>';
    case 'Ducha': return ic + '<b class="gotas"></b>';
    case 'Riego': return '<b class="gotas"></b>' + ic;
    default: return ic;
  }
}

const refs = {};
function construirCasa() {
  const casa = document.getElementById('casa');
  for (const [amb, items] of Object.entries(CASA)) {
    const div = document.createElement('div');
    div.className = 'ambiente'; div.dataset.a = amb;
    div.innerHTML = `<h2>${amb}</h2><div class="halo"></div><div class="piso"></div>`
      + (MUEBLES[amb] || []).map(([e, x, b, t]) => `<span class="mueble" style="left:${x}%;bottom:${b}%;font-size:${t}rem">${e}</span>`).join('')
      + Object.entries(items).map(([n, d]) => {
        const [x, y] = POS_AMB[amb]?.[n] || POS[n];
        return `<div class="dis ${n}" data-n="${n}" style="left:${x}%;top:${y}%">${dibujo(n, d)}<small class="et"></small></div>`;
      }).join('');
    div.onclick = () => { ambienteActual = amb; dibujarCasa(); };
    casa.appendChild(div);
    refs[amb] = div;
  }
}

// Solo actualiza clases (no reconstruye), así las animaciones no se reinician
function dibujarCasa() {
  if (!Object.keys(refs).length) construirCasa();
  dibujarGuia();
  for (const [amb, items] of Object.entries(CASA)) {
    const div = refs[amb];
    div.classList.toggle('luz-on', !!items.Luz.on);
    div.classList.toggle('actual', amb === ambienteActual);
    div.style.setProperty('--b', items.Luz.brillo ?? 1);
    for (const [n, d] of Object.entries(items)) {
      const e = div.querySelector(`.dis[data-n="${n}"]`);
      e.classList.toggle('on', !!d.on);
      e.querySelector('.et').textContent = `${n}: ${textoEstado(n, d)}`;
    }
  }
}
