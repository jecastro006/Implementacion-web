/*
  WallpaperHub
  Funciones incluidas:
  1. Menú responsive
  2. Filtros de la galería
  3. Favoritos guardados con localStorage
*/

const FAVORITES_KEY = "wallpaperhub_favorites";

const menuToggle = document.querySelector("#menu-toggle");
const navMenu = document.querySelector("#nav-menu");
const toast = document.querySelector("#toast");

function obtenerFavoritos() {
  try {
    return JSON.parse(localStorage.getItem(FAVORITES_KEY)) || [];
  } catch (error) {
    return [];
  }
}

function guardarFavoritos(favoritos) {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(favoritos));
}

function mostrarToast(mensaje) {
  if (!toast) return;
  toast.textContent = mensaje;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2200);
}

function actualizarContadorFavoritos() {
  const favoritos = obtenerFavoritos();
  document.querySelectorAll("[data-favorites-count]").forEach(contador => {
    contador.textContent = favoritos.length;
  });
}

function actualizarBotonesFavoritos() {
  const idsGuardados = new Set(obtenerFavoritos().map(fondo => fondo.id));
  document.querySelectorAll(".product-card").forEach(tarjeta => {
    const boton = tarjeta.querySelector(".btn-agregar");
    if (!boton) return;
    const guardado = idsGuardados.has(tarjeta.dataset.id);
    boton.textContent = guardado ? "Guardado ✓" : "Guardar";
    boton.classList.toggle("btn-secondary", guardado);
    boton.classList.toggle("btn-primary", !guardado);
  });
}

function agregarFavorito(tarjeta) {
  const favoritos = obtenerFavoritos();
  const fondo = {
    id: tarjeta.dataset.id,
    nombre: tarjeta.dataset.nombre,
    categoria: tarjeta.dataset.categoria,
    imagen: tarjeta.dataset.imagen
  };

  if (favoritos.some(item => item.id === fondo.id)) {
    mostrarToast("Este fondo ya está en tus favoritos");
    return;
  }

  favoritos.push(fondo);
  guardarFavoritos(favoritos);
  actualizarContadorFavoritos();
  actualizarBotonesFavoritos();
  mostrarToast("Fondo guardado en favoritos");
}

function configurarBotonesAgregar() {
  document.querySelectorAll(".btn-agregar").forEach(boton => {
    boton.addEventListener("click", () => agregarFavorito(boton.closest(".product-card")));
  });
}

function configurarMenuResponsive() {
  if (!menuToggle || !navMenu) return;
  menuToggle.addEventListener("click", () => {
    navMenu.classList.toggle("open");
    const abierto = navMenu.classList.contains("open");
    menuToggle.setAttribute("aria-expanded", abierto);
    menuToggle.textContent = abierto ? "✕" : "☰";
  });
}

function configurarFiltrosCatalogo() {
  const botones = document.querySelectorAll(".filter-button");
  const tarjetas = document.querySelectorAll(".catalog-grid .product-card");
  const sinResultados = document.querySelector("#sin-resultados");
  if (!botones.length || !tarjetas.length) return;

  botones.forEach(boton => {
    boton.addEventListener("click", () => {
      botones.forEach(item => item.classList.remove("active"));
      boton.classList.add("active");
      const filtro = boton.dataset.filtro;
      let visibles = 0;

      tarjetas.forEach(tarjeta => {
        const mostrar = filtro === "todos" || tarjeta.dataset.categoria === filtro;
        tarjeta.hidden = !mostrar;
        if (mostrar) visibles += 1;
      });

      if (sinResultados) sinResultados.hidden = visibles > 0;
    });
  });
}

function eliminarFavorito(id) {
  guardarFavoritos(obtenerFavoritos().filter(fondo => fondo.id !== id));
  renderizarFavoritos();
  actualizarContadorFavoritos();
  mostrarToast("Fondo eliminado de favoritos");
}

function renderizarFavoritos() {
  const contenedor = document.querySelector("#favoritos-contenedor");
  const estadoVacio = document.querySelector("#favoritos-vacio");
  if (!contenedor || !estadoVacio) return;

  const favoritos = obtenerFavoritos();
  contenedor.innerHTML = "";
  estadoVacio.style.display = favoritos.length ? "none" : "grid";

  favoritos.forEach(fondo => {
    const item = document.createElement("article");
    item.className = "cart-item";
    item.innerHTML = `
      <img src="${fondo.imagen}" alt="Fondo ${fondo.nombre}">
      <div>
        <h3>${fondo.nombre}</h3>
        <p>${fondo.categoria}</p>
        <div class="cart-item-actions">
          <a class="btn btn-small btn-primary" href="${fondo.imagen}" target="_blank" rel="noopener">Ver imagen</a>
          <a class="btn btn-small btn-secondary" href="${fondo.imagen}" download>Descargar</a>
          <button class="remove-button" data-id="${fondo.id}">Eliminar</button>
        </div>
      </div>`;
    contenedor.appendChild(item);
  });

  const naturaleza = favoritos.filter(fondo => fondo.categoria.toLowerCase() === "naturaleza").length;
  const espacio = favoritos.filter(fondo => fondo.categoria.toLowerCase() === "espacio").length;
  document.querySelector("#total-favoritos").textContent = favoritos.length;
  document.querySelector("#total-naturaleza").textContent = naturaleza;
  document.querySelector("#total-espacio").textContent = espacio;
}

function configurarEventosFavoritos() {
  const contenedor = document.querySelector("#favoritos-contenedor");
  const botonVaciar = document.querySelector("#vaciar-favoritos");

  if (contenedor) {
    contenedor.addEventListener("click", event => {
      const boton = event.target.closest(".remove-button");
      if (boton) eliminarFavorito(boton.dataset.id);
    });
  }

  if (botonVaciar) {
    botonVaciar.addEventListener("click", () => {
      guardarFavoritos([]);
      renderizarFavoritos();
      actualizarContadorFavoritos();
      mostrarToast("Lista de favoritos vaciada");
    });
  }
}

configurarMenuResponsive();
configurarBotonesAgregar();
configurarFiltrosCatalogo();
configurarEventosFavoritos();
renderizarFavoritos();
actualizarContadorFavoritos();
actualizarBotonesFavoritos();
