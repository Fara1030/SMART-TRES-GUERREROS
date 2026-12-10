const guardado = JSON.parse(localStorage.getItem('historial') || '[]');
function pintar() {
  document.getElementById('historial').replaceChildren(...guardado.map(t => {
    const li = document.createElement('li'); li.textContent = t; return li;
  }));
}
function registrar(texto) {
  guardado.unshift(`${new Date().toLocaleTimeString()} - ${texto}`);
  guardado.splice(50);
  localStorage.setItem('historial', JSON.stringify(guardado));
  pintar();
}
function borrarHistorial() { guardado.length = 0; localStorage.removeItem('historial'); pintar(); }
pintar();
