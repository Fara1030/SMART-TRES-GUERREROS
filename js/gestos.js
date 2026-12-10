const CLASES = ['palma', 'puno', 'pulgar_arriba', 'pulgar_abajo', 'ok', 'dos_dedos', 'ninguno'];
const X = [], Y = [];
let modelo = null, puntos = null, ultimo = '', cuadros = 0, trayecto = [], pausa = 0;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// Normaliza los 21 puntos respecto a la muñeca y al tamaño de la mano
function vector(p) {
  const e = dist(p[0], p[9]) || 1;
  return p.flatMap(q => [(q.x - p[0].x) / e, (q.y - p[0].y) / e]);
}

function porReglas(p) {
  const arriba = [8, 12, 16, 20].map(i => dist(p[i], p[0]) > dist(p[i - 2], p[0]) * 1.15);
  const n = arriba.filter(Boolean).length;
  const e = dist(p[0], p[9]);
  if (dist(p[4], p[8]) < e * 0.3 && arriba[1] && arriba[2] && arriba[3]) return 'ok';
  if (n === 4) return 'palma';
  if (n === 2 && arriba[0] && arriba[1]) return 'dos_dedos';
  if (n === 0) {
    const dy = (p[4].y - p[5].y) / e;
    if (dy < -0.6) return 'pulgar_arriba';
    if (dy > 0.6) return 'pulgar_abajo';
    return 'puno';
  }
  return 'ninguno';
}

function clasificar(p) {
  if (!modelo) return porReglas(p);
  return tf.tidy(() => {
    const r = modelo.predict(tf.tensor2d([vector(p)])).dataSync();
    const i = r.indexOf(Math.max(...r));
    return r[i] > 0.8 ? CLASES[i] : 'ninguno';
  });
}

function alDetectar(res) {
  puntos = res.multiHandLandmarks?.[0] || null;
  const g = puntos ? clasificar(puntos) : 'ninguno';
  document.getElementById('gesto').textContent = g;
  if (!puntos) { trayecto = []; ultimo = ''; return; }
  if (document.getElementById('regular').checked) {
    regularLuz(Math.min(1, Math.max(0, (0.85 - puntos[9].y) / 0.65)));
    return;
  }
  const ahora = Date.now();
  // Deslizamiento (solo en el dormitorio, con la palma abierta)
  if (ambienteActual === 'Dormitorio' && g === 'palma') {
    trayecto = trayecto.filter(t => ahora - t.t < 600);
    trayecto.push({ x: puntos[0].x, t: ahora });
    const dx = puntos[0].x - trayecto[0].x;
    if (Math.abs(dx) > 0.25 && ahora > pausa) {
      // la imagen de la cámara está invertida respecto al usuario
      ejecutarComando(dx < 0 ? 'mano_derecha' : 'mano_izquierda');
      pausa = ahora + 1200; trayecto = [];
    }
    return;
  }
  cuadros = g === ultimo ? cuadros + 1 : 0;
  ultimo = g;
  if (cuadros === 10 && g !== 'ninguno') ejecutarComando(g); // gesto sostenido
}

async function iniciarCamara() {
  const video = document.getElementById('video');
  video.srcObject = await navigator.mediaDevices.getUserMedia({ video: true });
  await video.play();
  const hands = new Hands({ locateFile: f => `https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/${f}` });
  hands.setOptions({ maxNumHands: 1, modelComplexity: 1, minDetectionConfidence: 0.7 });
  hands.onResults(alDetectar);
  (async function ciclo() { await hands.send({ image: video }); requestAnimationFrame(ciclo); })();
}

function capturarMuestra() {
  if (!puntos) return 'Muestra tu mano a la cámara';
  X.push(vector(puntos));
  Y.push(document.getElementById('clase').selectedIndex);
  return `${X.length} muestras`;
}

async function entrenar() {
  if (new Set(Y).size < CLASES.length) return 'Captura muestras de todas las clases (unas 30 de cada una)';
  const m = tf.sequential();
  m.add(tf.layers.dense({ inputShape: [42], units: 32, activation: 'relu' }));
  m.add(tf.layers.dense({ units: CLASES.length, activation: 'softmax' }));
  m.compile({ optimizer: 'adam', loss: 'categoricalCrossentropy' });
  const xs = tf.tensor2d(X), ys = tf.oneHot(tf.tensor1d(Y, 'int32'), CLASES.length);
  await m.fit(xs, ys, { epochs: 60, shuffle: true });
  xs.dispose(); ys.dispose();
  modelo = m;
  await m.save('localstorage://gestos');
  return 'Modelo entrenado y guardado';
}

async function cargarModelo() {
  try {
    modelo = await tf.loadLayersModel('localstorage://gestos');
    document.getElementById('muestras').textContent = 'Modelo guardado en uso';
  } catch { /* aún no hay modelo: se usan las reglas */ }
}
