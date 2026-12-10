// Detector de aplausos: pico fuerte, repentino y con mucha energía aguda
async function iniciarMicrofono() {
  const flujo = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  const ctx = new AudioContext();
  const an = ctx.createAnalyser();
  an.fftSize = 1024; an.smoothingTimeConstant = 0;
  ctx.createMediaStreamSource(flujo).connect(an);
  const onda = new Float32Array(an.fftSize), frec = new Uint8Array(an.frequencyBinCount);
  let fondo = 0.02, ultimoGolpe = 0, golpes = 0, espera;

  setInterval(() => {
    an.getFloatTimeDomainData(onda); an.getByteFrequencyData(frec);
    let pico = 0;
    for (const v of onda) pico = Math.max(pico, Math.abs(v));
    const total = frec.reduce((a, b) => a + b, 0) || 1;
    const agudos = frec.slice(45).reduce((a, b) => a + b, 0) / total; // sobre ~2 kHz
    const ahora = performance.now();
    const umbral = +document.getElementById('umbral').value;
    if (pico > umbral && pico > fondo * 4 && agudos > 0.35 && ahora - ultimoGolpe > 180) {
      ultimoGolpe = ahora;
      golpes++;
      clearTimeout(espera);
      espera = setTimeout(() => {
        if (golpes <= 2) ejecutarComando('aplauso' + golpes);
        golpes = 0;
      }, 600);
    }
    fondo = fondo * 0.95 + pico * 0.05;
  }, 15);
}
