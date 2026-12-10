const $ = id => document.getElementById(id);
CLASES.forEach(c => $('clase').add(new Option(c)));
dibujarCasa();

function activar(boton, iniciar, nombre) {
  boton.onclick = async () => {
    boton.disabled = true;
    try { await iniciar(); registrar(`${nombre} activado`); }
    catch (e) { boton.disabled = false; $('estado').textContent = `No se pudo activar ${nombre}: revisa los permisos (${e.message})`; }
  };
}
activar($('btnCam'), iniciarCamara, 'cámara');
activar($('btnMic'), iniciarMicrofono, 'micrófono');
activar($('btnVoz'), iniciarVoz, 'voz');
$('btnBorrar').onclick = borrarHistorial;
cargarModelo();
$('btnMuestra').onclick = () => $('muestras').textContent = capturarMuestra();
$('btnEntrenar').onclick = async () => $('muestras').textContent = await entrenar();
