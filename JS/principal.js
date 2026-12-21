/* --------------------------------------------------------------------------------------------- */
/*                                                                                               */
/*                                      VARIABLES GLOBALES                                       */
/*                                                                                               */
/* --------------------------------------------------------------------------------------------- */
const navLinks = document.querySelectorAll(".navbar__menu a");
const seccionesMenu = document.querySelectorAll("section[id]");
const overlay = document.getElementById("overlay");
const overlayContent = document.getElementById("overlayContent");
const overlayClose = document.getElementById("overlayClose");

let donacionesFiltradas = [];
let recursosFiltrados = [];
let indiceMiniaturas = 0;
const cantidadMiniaturas = 20;

const calendarGrid = document.querySelector("#calendar__grid");
const monthTitle = document.querySelector(".calendar__actions h3");
const btnPrev = document.querySelector(".mes_anterior");
const btnNext = document.querySelector(".mes_siguiente");

// Fecha inicial
let currentDate = new Date(); // Diciembre 2025 (mes 11)
let year = currentDate.getFullYear();
let month = currentDate.getMonth();

const meses = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

let actividadesData = {}; // aquí se guardará el JSON

const navButtons = document.querySelectorAll(".btns_categories button");
const hoy = new Date(); // fecha real

const video_noticias = document.getElementById("video_noticias");

// Pie de pagina:
const qsomos = document.getElementById("qsomos");
const tycondiciones = document.getElementById("tycondiciones");
const pdprivacidad = document.getElementById("pdprivacidad");
const visitas = document.getElementById("visitas");
const altares = document.getElementById("altares");
const proseciones = document.getElementById("proseciones");
const nparroquia = document.getElementById("nparroquia");
const reliquias = document.getElementById("reliquias");
const adquisiciones = document.getElementById("adquisiciones");
const restauraciones = document.getElementById("restauraciones");
const uniformes = document.getElementById("uniformes");
const fundadores = document.getElementById("fundadores");
const mdperceverancia = document.getElementById("mdperceverancia");
const reconocimientos = document.getElementById("reconocimientos");
const mfallecidos = document.getElementById("mfallecidos");

/* --------------------------------------------------------------------------------------------- */
/*                                                                                               */
/*                                     NAVEGACIÓN - (NAVBAR)                                     */
/*                                                                                               */
/* --------------------------------------------------------------------------------------------- */
// Validamos el item INICIO para marcarlo al cargar la página...
if (navLinks.length > 0) {
  navLinks[0].classList.add("active");
}

// Marcar al hacer clic en cualquier opción del menú.
navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.forEach((item) => item.classList.remove("active"));
    link.classList.add("active");
  });
});

// Actualizar automáticamente mientras el usuario hace scroll por la página...
window.addEventListener("scroll", () => {
  let seccionActual = "";

  seccionesMenu.forEach((seccion) => {
    const topSeccion = seccion.offsetTop - 150; // Compensa la altura del navbar fijo
    if (window.scrollY >= topSeccion) {
      seccionActual = seccion.getAttribute("id");
    }
  });

  if (seccionActual) {
    navLinks.forEach((link) => {
      link.classList.remove("active");
      if (link.getAttribute("href") === `#${seccionActual}`) {
        link.classList.add("active");
      }
    });
  }
});

const navbarToggle = document.querySelector(".navbar__toggle");
const navbarMenu = document.querySelector(".navbar__menu");

navbarToggle.addEventListener("click", () => {
  const abierto = navbarMenu.classList.toggle("menu-abierto");
  navbarToggle.classList.toggle("menu-activo", abierto);
  navbarToggle.setAttribute("aria-expanded", abierto);
  navbarToggle.setAttribute(
    "aria-label",
    abierto ? "Cerrar menú" : "Abrir menú",
  );
});

// Cerrar el menú al seleccionar una sección
navbarMenu.querySelectorAll("a").forEach((enlace) => {
  enlace.addEventListener("click", () => {
    navbarMenu.classList.remove("menu-abierto");
    navbarToggle.classList.remove("menu-activo");
    navbarToggle.setAttribute("aria-expanded", "false");
    navbarToggle.setAttribute("aria-label", "Abrir menú");
  });
});

/* --------------------------------------------------------------------------------------------- */
/*                                                                                               */
/*                                  DONACIONES O TRANSPARENCIA                                   */
/*                                                                                               */
/* --------------------------------------------------------------------------------------------- */

// Funcion que lee el Json de las donaciones...
const cargarDonaciones = async () => {
  const respuesta = await fetch("./JSON/donaciones.json");
  const datos_transparencia = await respuesta.json();
  return datos_transparencia;
};

// Función que muestra los ultimos 8 recursos actualizados...
// Función auxiliar para formatear "2026-11-01" -> "01 Nov 2026"
const formatearFechaCorta = (fechaISO) => {
  const [anio, mes, dia] = fechaISO.split("-");
  const mesesCortos = [
    "Ene",
    "Feb",
    "Mar",
    "Abr",
    "May",
    "Jun",
    "Jul",
    "Ago",
    "Sep",
    "Oct",
    "Nov",
    "Dic",
  ];
  return `${dia} ${mesesCortos[parseInt(mes, 10) - 1]} ${anio}`;
};

// Función reutilizable para armar el HTML de cada tarjeta
const crearTarjetaDonacion = (r) => {
  const esGasto = r.tipo_movimiento === "egreso" || r.categoria === "gastos";
  return `
    <article class="donacion__card ${esGasto ? "donacion__card--gasto" : ""}">
      <div class="donacion__header">
        <span class="donacion__recibo">#${r.id}</span>
        <span class="donacion__fecha">${formatearFechaCorta(r.fecha)}</span>
      </div>

      <span class="donacion__badge badge--${r.categoria}">${r.etiqueta}</span>
      <h4 class="${esGasto ? "donacion__monto_gasto" : "donacion__monto"}">${r.ofrenda}</h4>
      <p class="donacion__donante">
        <strong>${esGasto ? "Rubro:" : "Donante:"}</strong> ${r.donante}
      </p>
      <p class="donacion__desc">${r.descripcion}</p>

      <div class="donacion__footer">
        <span class="donacion__estado ${esGasto ? "estado--gasto" : "estado--ok"}">
          ${esGasto ? "<i class='fa-solid fa-money-bill-transfer'></i>" : "<i class='fa-solid fa-money-bill-1-wave'></i>"} ${r.respaldo}
        </span>
      </div>
    </article>
  `;
};

// Pinta los últimos 8 ingresos propios en estricto orden cronológico (excluye gastos y aportes a la parroquia)
const mostrarUltimos8_donativos = async () => {
  const donaciones = await cargarDonaciones();

  // Filtramos únicamente ingresos propios (sin gastos ni donativos directos a la parroquia)
  const entradasPropias = donaciones.filter(
    (d) =>
      d.tipo_movimiento === "ingreso" &&
      d.categoria !== "gastos" &&
      d.categoria !== "parroquia",
  );

  // Ordenar estrictamente por fecha (más reciente primero)
  entradasPropias.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
  const ultimos8 = entradasPropias.slice(0, 8);

  const grid_donaciones = document.getElementById("donaciones_grid");
  if (!grid_donaciones) return;

  grid_donaciones.innerHTML = ultimos8.map(crearTarjetaDonacion).join("");
};

// Función que filtra los donaciones en las categorías...
const filtrarPorCategoriaDonaciones = async (categoria) => {
  // Validadmos
  if (categoria == "todas") {
    // Mostramos los ultimos 8 registros de donaciones...
    mostrarUltimos8_donativos();
  } else {
    const donaciones = await cargarDonaciones();
    const filtrados = donaciones.filter((r) => r.categoria === categoria);
    const ultimos8 = filtrados.slice(0, 8);

    const grid_donaciones = document.getElementById("donaciones_grid");

    grid_donaciones.innerHTML = ultimos8.map(crearTarjetaDonacion).join("");
  }
};

// Función que abre la ventana con todas las donaciones...
const abrirOverlayDonaciones = async () => {
  const conteos = await obtenerConteosDonaciones();

  abrirOverlay(`
    ${generarNavbarCategoriasDonaciones(conteos)}
    <input type="text" id="buscadorDonaciones" placeholder="Buscar..." class="overlay_buscador">
    <div class="donaciones_grid_layout" id="overlay_donaciones_layout">
    </div>
  `);

  cargarDonacionesOverlay("todas");
};

// Función que genera el navbar de categorias en la ventana modal...
const generarNavbarCategoriasDonaciones = (conteos) => {
  return `
    <nav class="overlay_categorias_donaciones">
      <button data-cat="todas" class="active">Todas (${conteos.todas})</button>
      <button data-cat="economicos">Aportes y Colectas (${conteos.economicos})</button>
      <button data-cat="misas">Misas (${conteos.misas})</button>
      <button data-cat="ventas">Ventas (${conteos.ventas})</button>
      <button data-cat="altar">Altar y Procesión (${conteos.altar})</button>
      <button data-cat="ajuar">Ajuar y Patrimonio (${conteos.ajuar})</button>
      <button data-cat="viveres">Víveres y Logística (${conteos.viveres})</button>
      <button data-cat="gastos">Gastos y Egresos (${conteos.gastos})</button>
    </nav>
  `;
};

// Función que cuenta los registros del archivo Json...
const obtenerConteosDonaciones = async () => {
  const donaciones = await cargarDonaciones();

  return {
    todas: donaciones.length, // <-- Total real de registros
    economicos: donaciones.filter((r) => r.categoria === "economicos").length,
    misas: donaciones.filter((r) => r.categoria === "misas").length,
    ventas: donaciones.filter((r) => r.categoria === "ventas").length,
    altar: donaciones.filter((r) => r.categoria === "altar").length,
    ajuar: donaciones.filter((r) => r.categoria === "ajuar").length,
    viveres: donaciones.filter((r) => r.categoria === "viveres").length,
    gastos: donaciones.filter((r) => r.categoria === "gastos").length,
  };
};

// Función que crea la vista completa en la ventana modal...
const cargarDonacionesOverlay = async (categoria) => {
  const donaciones = await cargarDonaciones();

  // Ordenar siempre de más reciente a más antigua
  donaciones.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

  if (categoria === "todas") {
    donacionesFiltradas = donaciones;
  } else {
    donacionesFiltradas = donaciones.filter((r) => r.categoria === categoria);
  }

  // Limpiar el buscador si el usuario cambia de pestaña
  const inputBuscador = document.getElementById("buscadorDonaciones");
  if (inputBuscador) inputBuscador.value = "";

  const grid_donaciones = document.getElementById("overlay_donaciones_layout");
  if (!grid_donaciones) return;

  grid_donaciones.innerHTML = donacionesFiltradas.length
    ? donacionesFiltradas.map(crearTarjetaDonacion).join("")
    : `<p>No hay registros en esta categoría.</p>`;
};

/* --------------------------------------------------------------------------------------------- */
/*                        RESUMEN AUTOMÁTICO DE TRANSPARENCIA Y RENDICIÓN                        */
/* --------------------------------------------------------------------------------------------- */
const actualizarResumenDonaciones = async () => {
  const donaciones = await cargarDonaciones();

  // 1. Sumar todos los Aportes Económicos propios (economicos + misas + ventas)
  const totalIngresos = donaciones
    .filter(
      (d) =>
        d.tipo_movimiento === "ingreso" &&
        ["economicos", "misas", "ventas"].includes(d.categoria),
    )
    .reduce((acum, item) => acum + (Number(item.monto) || 0), 0);

  // 2. Contar Ofrendas en Especie (altar + ajuar + viveres + otros)
  const cantidadEspecie = donaciones.filter((d) =>
    ["altar", "ajuar", "viveres", "otros"].includes(d.categoria),
  ).length;

  // 3. Sumar todos los Gastos y Egresos
  const totalEgresos = donaciones
    .filter((d) => d.tipo_movimiento === "egreso" || d.categoria === "gastos")
    .reduce((acum, item) => acum + (Number(item.monto) || 0), 0);

  // Pintar los 3 totales en pantalla con formato moneda ($0,000.00)
  const elIngresos = document.getElementById("totalEfectivoDonado");
  const elEspecie = document.getElementById("totalOfrendasEspecie");
  const elEgresos = document.getElementById("totalGastosEgresos");

  if (elIngresos) {
    elIngresos.textContent = totalIngresos.toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
    });
  }

  if (elEspecie) {
    elEspecie.textContent = `${cantidadEspecie} ${cantidadEspecie === 1 ? "Ofrenda" : "Ofrendas"}`;
  }

  if (elEgresos) {
    elEgresos.textContent = totalEgresos.toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
    });
  }

  // 4. Evaluar Estado de Rendición (últimos 6 días del mes -> "En Proceso")
  const elEstado = document.getElementById("estadoRendicion");
  const elDetalleEstado = document.getElementById("detalleRendicion");

  if (elEstado) {
    const fechaActual = new Date();
    const anioActual = fechaActual.getFullYear();
    const mesActual = fechaActual.getMonth();
    const diaActual = fechaActual.getDate();

    // Último día real del mes actual (28, 29, 30 o 31)
    const ultimoDiaMes = new Date(anioActual, mesActual + 1, 0).getDate();
    const diasRestantes = ultimoDiaMes - diaActual;

    // Si faltan 6 días o menos para terminar el mes (ej. del 25 al 31)
    if (diasRestantes <= 6) {
      elEstado.textContent = "En Proceso";
      elEstado.style.color = "#d97706"; // Ámbar / naranja suave de cierre
      if (elDetalleEstado) {
        elDetalleEstado.textContent = "Cierre contable mensual en revisión";
      }
    } else {
      elEstado.textContent = "Al Día";
      elEstado.classList.add("resumen__valor--ok");
      if (elDetalleEstado) {
        elDetalleEstado.textContent = "Libro abierto para toda la comunidad";
      }
    }
  }
};

/* --------------------------------------------------------------------------------------------- */
/*                                                                                               */
/*                                     RECURSOS O INVENTARIO                                     */
/*                                                                                               */
/* --------------------------------------------------------------------------------------------- */
// Funcion que lee el Json de los recursos o inventarios...
const cargarRecursos = async () => {
  const respuesta = await fetch("./JSON/recursos.json");
  const datos = await respuesta.json();
  return datos;
};

// Función que muestra los ultimos 4 recursos actualizados...
const mostrarUltimos4 = async () => {
  const recursos = await cargarRecursos();

  // Ordenar por fecha descendente (más nuevos primero)
  recursos.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
  const ultimos4 = recursos.slice(0, 4);
  const grid = document.getElementById("recursos_grid");

  grid.innerHTML = ultimos4
    .map(
      (r) => `
        <article class="resource__card">
          <div class="img_recurso" style="background-image: url('${r.imagen}')"></div>
          <div class="datos_recursos">
            <h4>${r.titulo}</h4>
            <p>${r.descripcion_corta}</p>
          </div>
        </article>
      `,
    )
    .join("");
};

// Función que filtra los recursos en las categorías...
const filtrarPorCategoria = async (categoria) => {
  const recursos = await cargarRecursos();
  const filtrados = recursos.filter((r) => r.categoria === categoria);
  const grid = document.getElementById("recursos_grid");

  grid.innerHTML = filtrados
    .map(
      (r) => `
        <article class="resource__card">
          <div class="img_recurso" style="background-image: url('${r.imagen}')"></div>
          <div class="datos_recursos">
            <h4>${r.titulo}</h4>
            <p>${r.descripcion_corta}</p>
          </div>
        </article>
      `,
    )
    .join("");
};

// Función que abre la ventana con todas los recursos...
const abrirOverlayRecursos = async () => {
  const conteos = await obtenerConteos();

  abrirOverlay(`
    ${generarNavbarCategorias(conteos)}
    <input type="text" id="buscadorRecursos" placeholder="Buscar..." class="overlay_buscador">
    <div class="overlay_recursos_layout">
      <div class="overlay_recursos_lista" id="listaMiniaturas"></div>
      <div class="overlay_recursos_detalle" id="detalleRecurso"></div>
    </div>
  `);

  cargarRecursosOverlay("otros");
};

// Función que genera el navbar de categorias en la ventana modal...
const generarNavbarCategorias = (conteos) => {
  return `
    <nav class="overlay_categorias">
      <button data-cat="andas">Andas (${conteos.andas})</button>
      <button data-cat="vestidos">Vestidos (${conteos.vestidos})</button>
      <button data-cat="estandartes">Estandartes (${conteos.estandartes})</button>
      <button data-cat="velas">Velas (${conteos.velas})</button>
      <button data-cat="otros" class="active">Otros (${conteos.otros})</button>
    </nav>
  `;
};

// Función que cuenta las actividades del archivo Json...
const obtenerConteos = async () => {
  const recursos = await cargarRecursos();

  return {
    andas: recursos.filter((r) => r.categoria === "andas").length,
    vestidos: recursos.filter((r) => r.categoria === "vestidos").length,
    estandartes: recursos.filter((r) => r.categoria === "estandartes").length,
    velas: recursos.filter((r) => r.categoria === "velas").length,
    otros: recursos.filter((r) => r.categoria === "otros").length,
  };
};

// Función que crea la vista completa en la ventana modal...
const cargarRecursosOverlay = async (categoria) => {
  const recursos = await cargarRecursos();
  recursosFiltrados = recursos.filter((r) => r.categoria === categoria);

  indiceMiniaturas = 0;

  document.getElementById("listaMiniaturas").innerHTML = "";
  cargarMasMiniaturas();

  if (recursosFiltrados.length > 0) {
    mostrarDetalleRecurso(recursosFiltrados[0].id);
  }
};

// Función que carga las miniaturas...
const cargarMasMiniaturas = () => {
  const lista = document.getElementById("listaMiniaturas");

  const bloque = recursosFiltrados.slice(
    indiceMiniaturas,
    indiceMiniaturas + cantidadMiniaturas,
  );

  bloque.forEach((r) => {
    lista.innerHTML += `
      <div class="miniatura_recurso" onclick="mostrarDetalleRecurso(${r.id})">
        <div class="thumb" style="background-image:url('${r.imagen}')"></div>
        <h4>${r.titulo}</h4>
      </div>
    `;
  });

  indiceMiniaturas += cantidadMiniaturas;
};

// Función que muestra los detalles del recurso...
const mostrarDetalleRecurso = async (id) => {
  const recursos = await cargarRecursos();
  const r = recursos.find((x) => x.id === id);

  const detalle = document.getElementById("detalleRecurso");

  detalle.innerHTML = `
    <div class="fade-in">
      <div class="detalle_imagen">
        <img src="${r.imagen}" alt="${r.titulo}">
      </div>

      <h1>${r.titulo}</h1>
      <p>${r.descripcion_larga}</p>
    </div>
  `;
};

/* --------------------------------------------------------------------------------------------- */
/*                                                                                               */
/*                                   CALENDARIO DE ACTIVIDADES                                   */
/*                                                                                               */
/* --------------------------------------------------------------------------------------------- */
// ´Funcíon que carga las actividades...
async function cargarVideosActividades() {
  const actividades = await cargarActividades();

  // Ordenar por fecha (más reciente primero)
  actividades.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

  // Video principal
  const principal = actividades[0];

  // Últimos 4 videos
  const ultimos4 = actividades.slice(1, Math.min(4, actividades.length));

  // Contenedor del video.
  const contenedor = document.getElementById("videoLayout");

  contenedor.innerHTML = `
    <div class="video-main">
      <div id="videoPrincipal" class="video-area">
        <div class="video-thumbnail" style="background-image: url('${principal.imagen}')">
          <div class="play-button" onclick="reproducirVideo('${principal.video}', 'videoPrincipal')">
            <i class="fa-solid fa-play"></i>
          </div>
        </div>
      </div>
      <h3 class="video-title">${principal.titulo}</h3>
      <p class="video-desc">${principal.descripcion_corta}</p>
    </div>

    <div class="video-list">
      ${ultimos4
        .map(
          (v) => `
        <div class="video-item" onclick="reproducirVideo('${v.video}', 'videoPrincipal')">
          <div class="video-thumb" style="background-image: url('${v.imagen}')"></div>
          <div class="video-info">
            <h4>${v.titulo}</h4>
            <p>${v.descripcion_corta}</p>
          </div>
        </div>
      `,
        )
        .join("")}
    </div>
  `;
}

// Función que reproduce el video seleccionado...
const reproducirVideo = (url, targetId) => {
  const area = document.getElementById(targetId);
  if (!area) return;

  const esEmbed = url.includes("youtube") || url.includes("vimeo");

  const reproductor = esEmbed
    ? `<iframe src="${url}" frameborder="0" allowfullscreen></iframe>`
    : `<video controls autoplay><source src="${url}" type="video/mp4"></video>`;

  area.innerHTML = `
    <div class="video-area">
      ${reproductor}
    </div>
  `;
};

// Función que lee el json de las actividades....
const cargarActividades = async () => {
  const res = await fetch("./JSON/actividades.json");
  return await res.json();
};

// Función que abre la ventana con las actividades y crea la vista...
const abrirOverlayActividades = async () => {
  const actividades = await cargarActividades();

  // Ordenar por fecha descendente
  actividades.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

  // Video principal (el primero)
  const principal = actividades[0];
  const resto = actividades.slice(1);

  abrirOverlay(`
    <h2>Actividades</h2>
    <input type="text" id="buscadorActividades" placeholder="Buscar por título..." class="overlay_buscador">

    <div class="overlay_actividades_layout">
      <div id="overlayVideoPrincipal" class="overlay_video_principal">
        <div class="video-area">
          <div class="video-thumbnail" style="background-image: url('${principal.imagen}')">
            <div class="play-button" onclick="reproducirVideo('${principal.video}', 'overlayVideoPrincipal')">
              <i class="fa-solid fa-play"></i>
            </div>
          </div>
        </div>
        <h3>${principal.titulo}</h3>
        <p>${principal.descripcion_corta}</p>
      </div>

      <div class="overlay_actividades_lista" id="listaActividades">
        ${resto
          .map(
            (a) => `
          <div class="card_activity" data-titulo="${a.titulo.toLowerCase()}" 
               onclick="mostrarActividad('${a.video}','${a.imagen}','${a.titulo}','${a.descripcion_corta}')" >
            <div class="card_thumb" style="background-image:url('${a.imagen}')"></div>
            <div class="card_info">
              <h5>${new Date(a.fecha).toLocaleDateString()}</h5>
              <p><strong>${a.titulo}</strong></p>
              <p>${a.descripcion_corta}</p>
            </div>
          </div>
        `,
          )
          .join("")}
      </div>
    </div>
  `);
};

// Función que muestra y reproduce el video de la actividad...
const mostrarActividad = (video, imagen, titulo, descripcion) => {
  const principal = document.getElementById("overlayVideoPrincipal");

  const esEmbed = video.includes("youtube") || video.includes("vimeo");

  const reproductor = esEmbed
    ? `<iframe src="${video}" frameborder="0" allowfullscreen></iframe>`
    : `<video controls autoplay><source src="${video}" type="video/mp4"></video>`;

  principal.innerHTML = `
    <div class="video-area">
      ${reproductor}
    </div>
    <h3>${titulo}</h3>
    <p>${descripcion}</p>
  `;
};

/* --------------------------------------------------------------------------------------------- */
/*                                                                                               */
/*                                   CALENDARIO DE ACTIVIDADES                                   */
/*                                                                                               */
/* --------------------------------------------------------------------------------------------- */

// Cargar JSON según el año activo
const cargarEventosCalendario = async (añoACargar = year) => {
  try {
    const res = await fetch(`./JSON/calendario_${añoACargar}.json`);
    if (!res.ok) throw new Error("No existe el calendario para este año");
    actividadesData = await res.json();
  } catch (error) {
    console.warn(`Aún no hay archivo JSON para el año ${añoACargar}`);
    actividadesData = {}; // Deja el calendario limpio sin romper la página
  }
};

// Renderizar calendario con conteo
const renderCalendar = () => {
  // Capturamos el año y mes aunque es por estetica del orden del código.
  year = currentDate.getFullYear();
  month = currentDate.getMonth();

  monthTitle.textContent = `${meses[month]} ${year}`;

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  calendarGrid.innerHTML = "";

  for (let i = 0; i < firstDay; i++) {
    const empty = document.createElement("div");
    empty.classList.add("calendar__day", "empty");
    calendarGrid.appendChild(empty);
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const day = document.createElement("div");
    day.classList.add("calendar__day");
    day.textContent = d;

    const fechaStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    day.dataset.date = fechaStr; // ✅ ahora cada día tiene su fecha exacta

    // Contador de actividades
    if (actividadesData[fechaStr]) {
      const contador = document.createElement("span");
      contador.classList.add("contador");
      contador.textContent = actividadesData[fechaStr].length;
      day.appendChild(contador);
    }

    // Día actual
    const hoy = new Date();
    if (
      d === hoy.getDate() &&
      month === hoy.getMonth() &&
      year === hoy.getFullYear()
    ) {
      day.classList.add("hoy", "selected"); // marcar como hoy y seleccionado
      mostrarActividadesDelDia(fechaStr); // mostrar actividades automáticamente
    }

    // Evento de selección manual
    day.addEventListener("click", () => {
      document
        .querySelectorAll(".calendar__day")
        .forEach((el) => el.classList.remove("selected"));
      day.classList.add("selected");
      mostrarActividadesDelDia(fechaStr);
    });

    calendarGrid.appendChild(day);
  }
};

// Botón mes anterior
btnPrev.addEventListener("click", async () => {
  const añoAnterior = currentDate.getFullYear();
  currentDate.setMonth(currentDate.getMonth() - 1);
  const nuevoAño = currentDate.getFullYear();

  // Si al retroceder cambiamos de año (ej. Ene 2027 -> Dic 2026), cargamos su JSON
  if (nuevoAño !== añoAnterior) {
    await cargarEventosCalendario(nuevoAño);
  }
  renderCalendar();
});

// Botón mes siguiente
btnNext.addEventListener("click", async () => {
  const añoAnterior = currentDate.getFullYear();
  currentDate.setMonth(currentDate.getMonth() + 1);
  const nuevoAño = currentDate.getFullYear();

  // Si al avanzar cambiamos de año (ej. Dic 2026 -> Ene 2027), cargamos su JSON
  if (nuevoAño !== añoAnterior) {
    await cargarEventosCalendario(nuevoAño);
  }
  renderCalendar();
});

// Mostrar actividades en el panel lateral
const mostrarActividadesDelDia = (fechaStr) => {
  const contenedor = document.querySelector(".actividades");
  contenedor.innerHTML = "";

  if (actividadesData[fechaStr]) {
    actividadesData[fechaStr].forEach((act) => {
      contenedor.innerHTML += `
        <div class="card_activity_calendario">
          <h5>${fechaStr} - ${act.hora}</h5>
          <p><strong>${act.titulo}</strong></p>
          <p>${act.descripcion}</p>
        </div>
      `;
    });
  } else {
    contenedor.innerHTML += `
      <div class="card_activity_calendario">
        <h5>00-00-000 - 00:00:00</h5>
        <p><strong>No hay actividades para este día.</strong></p>
        <p>-</p>
      </div>
    `;
  }
};

navButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    navButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    let start = new Date(hoy);
    let end = new Date(hoy);

    switch (btn.textContent.trim()) {
      case "Mes Actual":
        // mover currentDate al mes actual
        currentDate = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
        renderCalendar(); // dibuja el mes completo

        // seleccionar automáticamente el día actual
        const fechaHoyStr = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, "0")}-${String(hoy.getDate()).padStart(2, "0")}`;
        mostrarActividadesDelDia(fechaHoyStr);

        const hoyElemento = [
          ...document.querySelectorAll(".calendar__day"),
        ].find((el) => el.textContent == hoy.getDate());
        if (hoyElemento) {
          document
            .querySelectorAll(".calendar__day")
            .forEach((el) => el.classList.remove("selected"));
          hoyElemento.classList.add("selected");
        }
        break;

      case "Día Actual":
        renderCalendarRango(hoy, hoy);
        break;

      case "Actuales 7 días":
        const start7 = new Date(hoy);
        start7.setDate(hoy.getDate() - 7);
        renderCalendarRango(start7, hoy);
        break;

      case "Proximos 7 días":
        const end7 = new Date(hoy);
        end7.setDate(hoy.getDate() + 7);
        renderCalendarRango(hoy, end7);
        break;

      case "Proximos 15 días":
        const end15 = new Date(hoy);
        end15.setDate(hoy.getDate() + 15);
        renderCalendarRango(hoy, end15);
        break;

      case "Proximo mes":
        currentDate = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 1);
        renderCalendar();

        // seleccionar automáticamente el primer día del mes siguiente
        const primerDiaStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, "0")}-01`;
        mostrarActividadesDelDia(primerDiaStr);

        const primerDiaElemento = document.querySelector(
          ".calendar__day:not(.empty)",
        );
        if (primerDiaElemento) {
          document
            .querySelectorAll(".calendar__day")
            .forEach((el) => el.classList.remove("selected"));
          primerDiaElemento.classList.add("selected");
        }
        break;
    }
  });
});

// Nueva función que pinta solo los días dentro del rango
const renderCalendarRango = (start, end) => {
  calendarGrid.innerHTML = "";

  let fechaIter = new Date(start);
  while (fechaIter <= end) {
    const day = document.createElement("div");
    day.classList.add("calendar__day");
    day.textContent = fechaIter.getDate();

    const fechaStr = `${fechaIter.getFullYear()}-${String(fechaIter.getMonth() + 1).padStart(2, "0")}-${String(fechaIter.getDate()).padStart(2, "0")}`;
    day.dataset.date = fechaStr; // ✅ asignar la fecha al atributo

    // contador de actividades
    if (actividadesData[fechaStr]) {
      const contador = document.createElement("span");
      contador.classList.add("contador");
      contador.textContent = actividadesData[fechaStr].length;
      day.appendChild(contador);
    }

    // marcar hoy
    if (
      fechaIter.getDate() === hoy.getDate() &&
      fechaIter.getMonth() === hoy.getMonth() &&
      fechaIter.getFullYear() === hoy.getFullYear()
    ) {
      day.classList.add("hoy", "selected");
      mostrarActividadesDelDia(fechaStr);
    }

    day.addEventListener("click", () => {
      document
        .querySelectorAll(".calendar__day")
        .forEach((el) => el.classList.remove("selected"));
      day.classList.add("selected");
      mostrarActividadesDelDia(fechaStr);
    });

    calendarGrid.appendChild(day);

    // avanzar un día
    fechaIter.setDate(fechaIter.getDate() + 1);
  }
};

// Función que lista las actividades por hacer al buscar...
const buscarActividades = (texto) => {
  const contenedor = document.querySelector(".actividades");
  contenedor.innerHTML = "";

  if (!texto) {
    contenedor.innerHTML = "<p>Escribe para buscar actividades...</p>";
    return;
  }

  let resultados = [];

  Object.keys(actividadesData).forEach((fechaStr) => {
    const actividades = actividadesData[fechaStr];

    if (Array.isArray(actividades)) {
      actividades.forEach((act) => {
        if (
          act.titulo.toLowerCase().includes(texto) ||
          act.descripcion.toLowerCase().includes(texto)
        ) {
          resultados.push({ fechaStr, act });
        }
      });
    }
  });

  if (resultados.length === 0) {
    contenedor.innerHTML = "<p>No se encontraron actividades.</p>";
  } else {
    resultados.forEach((res) => {
      contenedor.innerHTML += `
        <div class="card_activity_calendario buscado" 
             onclick="seleccionarTarea('${res.fechaStr}')">
          <h5>${res.fechaStr} - ${res.act.hora}</h5>
          <p><strong>${res.act.titulo}</strong></p>
          <p>${res.act.descripcion}</p>
        </div>
      `;
    });
  }
};

// Función que me genera el calendario con el mes y fecha de la tarea que seleccioné...
const seleccionarDiaPorFecha = (fechaStr) => {
  const diaElemento = document.querySelector(
    `.calendar__day[data-date="${fechaStr}"]`,
  );
  if (!diaElemento) return false;

  document
    .querySelectorAll(".calendar__day")
    .forEach((el) => el.classList.remove("selected"));
  diaElemento.classList.add("selected");

  return true;
};

const seleccionarTarea = (fechaStr) => {
  const fecha = new Date(fechaStr);

  // Renderizar el mes completo
  currentDate = new Date(fecha.getFullYear(), fecha.getMonth(), 1);
  renderCalendar();

  // Seleccionar el día exacto
  seleccionarDiaPorFecha(fechaStr);

  // Mostrar actividades del día
  mostrarActividadesDelDia(fechaStr);
};

/* ============================================================================================= */
/* ================================ Función para genear el PDF ================================= */
/* ============================================================================================= */

/* ------------------ UTILIDADES ------------------ */
function formatearFecha(fechaISO) {
  const [año, mes, dia] = fechaISO.split("-");
  return `${dia}-${mes}-${año}`;
}

function obtenerNombreMes(mes) {
  const nombres = [
    "Enero",
    "Febrero",
    "Marzo",
    "Abril",
    "Mayo",
    "Junio",
    "Julio",
    "Agosto",
    "Septiembre",
    "Octubre",
    "Noviembre",
    "Diciembre",
  ];
  return nombres[parseInt(mes) - 1];
}

function obtenerNumeroMes(nombreMes) {
  const nombres = {
    Enero: 1,
    Febrero: 2,
    Marzo: 3,
    Abril: 4,
    Mayo: 5,
    Junio: 6,
    Julio: 7,
    Agosto: 8,
    Septiembre: 9,
    Octubre: 10,
    Noviembre: 11,
    Diciembre: 12,
  };
  return nombres[nombreMes];
}

function obtenerNombreDia(fecha) {
  const [año, mes, dia] = fecha.split("-").map(Number);
  const fechaLocal = new Date(año, mes - 1, dia);
  const dias = [
    "Domingo",
    "Lunes",
    "Martes",
    "Miércoles",
    "Jueves",
    "Viernes",
    "Sábado",
  ];
  return dias[fechaLocal.getDay()];
}

function obtenerDiasDelMes(año, mesNumero) {
  const dias = [];
  const total = new Date(año, mesNumero, 0).getDate();
  for (let d = 1; d <= total; d++) {
    dias.push(
      `${año}-${String(mesNumero).padStart(2, "0")}-${String(d).padStart(2, "0")}`,
    );
  }
  return dias;
}

function agruparPorMes(json) {
  const meses = {};
  Object.keys(json).forEach((key) => {
    if (key === "info_meses") return;
    const [año, mes] = key.split("-");
    const nombreMes = obtenerNombreMes(mes);
    if (!meses[nombreMes]) meses[nombreMes] = {};
    meses[nombreMes][key] = json[key];
  });
  return meses;
}

/* ------------------ GENERADORES ------------------ */
function generarPortada() {
  const pagina = document.createElement("section");
  pagina.classList.add("pagina");

  pagina.innerHTML = `
    <div class="portada">
        <div class="logo">
            <img src="IMG/logo_50_aniversario.png" />
        </div>
        <h2 class="titulo_portada">
            Programación de actividades para el año ${year} <br> Hermandad Del Santo Entierro De Cristo, Usulután
        </h2>
    </div>
  `;

  return pagina;
}

function generarFilaDia(fecha, nombreDia, actividades) {
  if (actividades.length === 0) {
    actividades = [{ titulo: "-", hora: "", descripcion: "-" }];
  }

  let actividadesHTML = actividades
    .map(
      (act) => `
        <div class="desglose_actividades_fecha">
            <h5>${act.titulo} ${act.hora ? `(${act.hora})` : ""}</h5>
            <p class="detalle_actividad">${act.descripcion}</p>
        </div>
      `,
    )
    .join("");

  return `
    <div class="dias_mes_actividades">
        <div class="fecha_nombre_dia">
            <h5>${formatearFecha(fecha)} - ${nombreDia}</h5>
        </div>
        ${actividadesHTML}
    </div>
  `;
}

function crearPaginaMes(nombreMes, año, incluirTitulo = true) {
  const pagina = document.createElement("section");
  pagina.classList.add("pagina");

  let html = "";

  if (incluirTitulo) {
    html += `
      <div class="nombre_mes">
          <h1>${nombreMes} - ${año}</h1>
          <p>Programación de actividades para el mes de ${nombreMes}</p>
      </div>
    `;
  }

  html += `<div class="filas"></div>`;
  pagina.innerHTML = html;

  return pagina;
}

/* ------------------ ALGORITMO INTELIGENTE POR ALTURA ------------------ */
function generarPaginasPorAltura(nombreMes, año, datosMes) {
  const contenedor = document.getElementById("contenedor_pdf");
  const mesNumero = obtenerNumeroMes(nombreMes);
  const dias = obtenerDiasDelMes(año, mesNumero);

  // Primera página con título
  let pagina = crearPaginaMes(nombreMes, año, true);
  let filasContainer = pagina.querySelector(".filas");
  contenedor.appendChild(pagina);

  // Medir altura real del título + margen
  const titulo = pagina.querySelector(".nombre_mes");
  const alturaTitulo = titulo ? titulo.getBoundingClientRect().height + 20 : 0;

  // 1056px (hoja carta) - 80px (padding arriba/abajo de .pagina) - alturaTitulo
  let alturaMaxima = 975 - alturaTitulo;
  let alturaAcumulada = 0;

  dias.forEach((fecha) => {
    const actividades = datosMes[fecha] || [];
    const nombreDia = obtenerNombreDia(fecha);

    const filaHTML = generarFilaDia(fecha, nombreDia, actividades);
    const temp = document.createElement("div");
    temp.innerHTML = filaHTML;
    const filaNodo = temp.firstElementChild;

    filasContainer.appendChild(filaNodo);
    // Medimos altura real + 4px del margin-bottom de .dias_mes_actividades
    const alturaFila = filaNodo.getBoundingClientRect().height + 4;

    if (alturaAcumulada + alturaFila > alturaMaxima) {
      filasContainer.removeChild(filaNodo);

      // Nueva página SIN encabezado del mes
      const nuevaPagina = crearPaginaMes(nombreMes, año, false);
      nuevaPagina.style.pageBreakBefore = "always";
      contenedor.appendChild(nuevaPagina);

      filasContainer = nuevaPagina.querySelector(".filas");
      filasContainer.appendChild(filaNodo);
      pagina = nuevaPagina;

      // En las hojas siguientes ya no hay título, así que cabe todo el alto útil
      alturaMaxima = 975;
      alturaAcumulada = alturaFila;
    } else {
      alturaAcumulada += alturaFila;
    }
  });
}

/* ------------------ CONTROLADOR PRINCIPAL ------------------ */
function generarPDFCompleto(json) {
  const contenedor = document.getElementById("contenedor_pdf");

  // Limpiar antes de generar
  contenedor.innerHTML = "";
  contenedor.appendChild(generarPortada());
  const meses = agruparPorMes(json);

  Object.keys(meses).forEach((nombreMes) => {
    generarPaginasPorAltura(nombreMes, year, meses[nombreMes]);
  });
}

async function cargarJSON() {
  const response = await fetch("./JSON/calendario_" + year + ".json");
  const json = await response.json();
  console.log(year);

  generarPDFCompleto(json);
}

document
  .getElementById("btnDescargarPDF")
  .addEventListener("click", async () => {
    const yearSeleccionado = currentDate.getFullYear();
    let ruta_json_fetch = "./JSON/calendario_" + yearSeleccionado + ".json";

    try {
      const response = await fetch(ruta_json_fetch);
      console.log(response);
      if (!response.ok) {
        alert(
          `Aún no está disponible la programación en PDF para el año ${yearSeleccionado}.`,
        );
        return;
      }

      const json = await response.json();
      generarPDFCompleto(json, yearSeleccionado);

      // Esperar a que las imágenes carguen
      const imgs = document.querySelectorAll("#contenedor_pdf img");
      await Promise.all(
        Array.from(imgs).map((img) => {
          return new Promise((resolve) => {
            if (img.complete) resolve();
            else img.onload = resolve;
          });
        }),
      );

      window.print();
    } catch (error) {
      console.error("Detalle exacto del error:", error);
      alert(
        `No se pudo cargar el calendario del año ${yearSeleccionado}. Revisa la consola (F12).`,
      );
    }
  });

/* --------------------------------------------------------------------------------------------- */
/*                                                                                               */
/*                                    VENTANAS DE INFORMACION                                    */
/*                                                                                               */
/* --------------------------------------------------------------------------------------------- */

// Función que abre la ventana
const abrirOverlay = (html) => {
  // Registrar la apertura en el historial del navegador
  if (!overlay.classList.contains("active")) {
    history.pushState({ ...history.state, overlayHermandad: true }, "");
  }

  overlay.classList.remove("overlay--imagen");
  overlayContent.innerHTML = html;
  overlay.classList.add("active");
  overlayClose.classList.add("active");
};

const abrirImagenFooter = (imagen) => {
  imagen.classList.toggle("footer__imagen--ampliada");
};

// Cierre visual de la ventana
const cerrarOverlayVisual = () => {
  overlay.classList.remove("active");
  overlayClose.classList.remove("active");

  setTimeout(() => {
    if (!overlay.classList.contains("active")) {
      overlayContent.innerHTML = "";
    }
  }, 400);
};

// Función que cierra la ventana
const cerrarOverlay = () => {
  if (history.state?.overlayHermandad) {
    history.back();
  } else {
    cerrarOverlayVisual();
  }
};

// Detectar el botón Atrás del navegador o dispositivo móvil
window.addEventListener("popstate", () => {
  if (!history.state?.overlayHermandad) {
    cerrarOverlayVisual();
  }
});

/* --------------------------------------------------------------------------------------------- */
/*                                                                                               */
/*                                         PIE DE PAGINA                                         */
/*                                                                                               */
/* --------------------------------------------------------------------------------------------- */

/* --------------------------------------------------------------------------------------------- */
/*                                 CONTENIDO DINÁMICO DEL FOOTER                                 */
/* --------------------------------------------------------------------------------------------- */
let footerDataCache = null;

const cargarInfoFooter = async () => {
  if (footerDataCache) return footerDataCache;
  try {
    const res = await fetch("./JSON/footer_info.json");
    if (!res.ok) throw new Error("No se encontró footer_info.json");
    footerDataCache = await res.json();
    return footerDataCache;
  } catch (error) {
    console.warn("Error cargando ../JSON/footer_info.json:", error);
    return {};
  }
};

// Función universal que arma títulos, párrafos, imágenes.
const abrirSeccionFooter = async (idSeccion) => {
  const datos = await cargarInfoFooter();
  const seccion = datos[idSeccion];

  if (!seccion || !seccion.bloques || seccion.bloques.length === 0) {
    abrirOverlay(`
      <h2>${seccion ? seccion.titulo : "Información de la Hermandad"}</h2>
      <p>Próximamente compartiremos los detalles e imágenes históricas de esta sección, conmemorando nuestros 50 años de fe, servicio y tradición.</p>
    `);
    return;
  }

  // Recorre cada bloque en el orden en que esté en el JSON
  const contenidoHTML = seccion.bloques
    .map((bloque) => {
      switch (bloque.tipo) {
        case "subtitulo":
          return `<h3>${bloque.texto}</h3>`;

        case "parrafo":
          return `<p>${bloque.texto}</p>`;

        case "imagen":
          return `
            <figure class="footer__figura">
              <img
                class="footer__imagen"
                src="${bloque.ruta}"
                data-full="${bloque.ruta}"
                data-caption="${bloque.pie || seccion.titulo}"
                alt="${bloque.pie || seccion.titulo}"
                loading="lazy"
              >

              ${
                bloque.pie
                  ? `<figcaption style="margin-top: 8px; font-size: 14px; color: #666; font-style: italic;">
                      ${bloque.pie}
                    </figcaption>`
                  : ""
              }
            </figure>
          `;

        case "lista":
          return `
            <ul style="margin: 15px 0 25px 20px; line-height: 1.8; font-size: 18px;">
              ${bloque.items.map((item) => `<li>${item}</li>`).join("")}
            </ul>
          `;

        // NUEVO BLOQUE: FUNDADORES
        case "fundadores":
          return `
            <div class="fundadores__contenedor">
              ${bloque.personas
                .map(
                  (persona) => `
                <article class="fundador__tarjeta">

                  <figure class="fundador__figura">
                    <img
                      class="fundador__imagen"
                      src="${persona.imagen}"
                      data-full="${persona.imagen}"
                      data-caption="${persona.nombre}"
                      alt="${persona.nombre}"
                      loading="lazy"
                    >
                    ${
                      persona.pie
                        ? `<figcaption class="fundador_pie_imagen">
                            ${persona.pie}
                          </figcaption>`
                        : ""
                    }
                  </figure>

                  <div class="fundador__contenido">

                    <h3 class="fundador__nombre">
                      ${persona.nombre}
                    </h3>

                    ${
                      persona.nombre_popular
                        ? `<p class="fundador__nombre-popular">
                            ${persona.nombre_popular}
                          </p>`
                        : ""
                    }

                    ${
                      persona.distincion
                        ? `<p class="fundador__distincion">
                            ${persona.distincion}
                          </p>`
                        : ""
                    }

                    <div class="fundador__descripcion">
                      ${persona.descripcion
                        .map((parrafo) => `<p>${parrafo}</p>`)
                        .join("")}
                    </div>

                  </div>
                </article>
              `,
                )
                .join("")}
            </div>
          `;

        // NUEVO BLOQUE: HERMANOS CAÍDOS
        case "hermanos_caidos":
          hermanoExpandidoId = null;
          return generarHermanosCaidos(bloque.personas);

        default:
          return "";
      }
    })
    .join("");

  abrirOverlay(`
    <h2>${seccion.titulo}</h2>
    ${contenidoHTML}
  `);
};

/* --------------------------------------------------------------------------------------------- */
/*                                  JUNTA DIRECTIVA Y REGLAMENTO                                 */
/* --------------------------------------------------------------------------------------------- */

let directivaDataCache = null;

const cargarInfoDirectiva = async () => {
  if (directivaDataCache) return directivaDataCache;

  try {
    const res = await fetch("./JSON/directivaA_estatutos.json");

    if (!res.ok) {
      throw new Error("No se encontró directivaA_estatutos.json");
    }

    directivaDataCache = await res.json();
    return directivaDataCache;
  } catch (error) {
    console.warn("Error cargando información de la Directiva:", error);
    return null;
  }
};

// Función principal que abre la información institucional
const abrirDirectiva = async () => {
  const datos = await cargarInfoDirectiva();

  if (!datos || !datos.directiva || !datos.reglamento) {
    abrirOverlay(`
      <h2>Junta Directiva</h2>
      <p>No fue posible cargar la información institucional. Por favor, inténtelo nuevamente.</p>
    `);
    return;
  }

  const contenidoHTML = `
    <section class="directiva">
      <header class="directiva__encabezado">
        <h2>${datos.directiva.titulo}</h2>
        <h3>${datos.directiva.subtitulo}</h3>
        <p>Período ${datos.directiva.periodo}</p>
      </header>
      <div class="directiva__miembros">
        ${generarTarjetasDirectiva(datos.directiva.miembros)}
      </div>
      <div class="directiva__nota">
        <p>${datos.directiva.nota_institucional}</p>
      </div>
    </section>

    <section class="reglamento">
      <header class="reglamento__encabezado">
        <h2>${datos.reglamento.titulo}</h2>
        <h3>${datos.reglamento.subtitulo}</h3>
      </header>

      ${generarReglamento(datos.reglamento)}
    </section>
  `;

  abrirOverlay(contenidoHTML);
};

// Genera las tarjetas de los miembros de la Junta Directiva
const generarTarjetasDirectiva = (miembros) => {
  return miembros
    .map((miembro) => {
      // Caso especial: cargo de Tesorería sin titular
      if (miembro.estado === "Cargo sin titular") {
        return `
          <article class="directiva__tarjeta directiva__tarjeta--sin-titular">
            <h3 class="directiva__cargo">
              ${miembro.cargo}
            </h3>
            <figure class="directiva__figura">
              <div class="directiva__imagen directiva__imagen--vacia"></div>
            </figure>
            <div class="directiva__personas">
              ${miembro.personas
                .map(
                  (persona) => `
                    <div class="directiva__persona">
                      <h4>${persona.nombre}</h4>
                      <p>${persona.estado}</p>
                    </div>
                  `,
                )
                .join("")}
            </div>
          </article>
        `;
      }

      // Tarjetas de los cargos con titular
      return `
        <article class="directiva__tarjeta">
          <h3 class="directiva__cargo">
            ${miembro.cargo}
          </h3>
          <figure class="directiva__figura">
            ${
              miembro.fotografia
                ? `
                  <img
                    class="directiva__imagen"
                    src="${miembro.fotografia}"
                    alt="${miembro.nombre}"
                    loading="lazy"
                  >
                `
                : `
                  <div class="directiva__imagen directiva__imagen--vacia"></div>
                `
            }
          </figure>
          <div class="directiva__contenido">
            <h4>${miembro.nombre}</h4>
          </div>
        </article>
      `;
    })
    .join("");
};

// Genera el contenido completo del Reglamento Interno
const generarReglamento = (reglamento) => {
  return `
    <div class="reglamento__contenido">
      ${reglamento.capitulos
        .map(
          (capitulo) => `
            <section class="reglamento__capitulo">
              <h3 class="reglamento__titulo-capitulo">
                ${capitulo.titulo}
              </h3>
              <div class="reglamento__articulos">
                ${capitulo.articulos
                  .map(
                    (articulo) => `
                      <article class="reglamento__articulo">
                        <h4>
                          Artículo ${articulo.numero}
                        </h4>
                        <p>
                          ${articulo.texto}
                        </p>
                      </article>
                    `,
                  )
                  .join("")}
              </div>
            </section>
          `,
        )
        .join("")}

      ${
        reglamento.nota_transcripcion
          ? `
            <div class="reglamento__nota">
              <p>${reglamento.nota_transcripcion}</p>
            </div>
          `
          : ""
      }
    </div>
  `;
};

/* =========================================================
   HERMANOS CAÍDOS
   ========================================================= */

let hermanoExpandidoId = null;
let hermanosCaidosDatosActuales = [];

// Evita que los datos del JSON puedan alterar el HTML generado.
const escaparHTML = (valor) => {
  return String(valor ?? "").replace(/[&<>"']/g, (caracter) => {
    const entidades = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entidades[caracter];
  });
};

// Genera los datos opcionales del hermano.
const generarDatosHermano = (persona) => {
  const campos = [
    {
      etiqueta: "Fecha de nacimiento",
      valor: persona.fecha_nacimiento,
    },
    {
      etiqueta: "Lugar",
      valor: persona.lugar,
    },
    {
      etiqueta: "Estado civil",
      valor: persona.estado_civil,
    },
    {
      etiqueta: "Fecha de ingreso a la Hermandad",
      valor: persona.fecha_ingreso,
    },
    {
      etiqueta: "Sacramentos",
      valor: persona.sacramentos,
    },
    {
      etiqueta: "Estado",
      valor: persona.estado,
    },
  ];

  return campos
    .filter(
      (campo) =>
        campo.valor !== null && campo.valor !== undefined && campo.valor !== "",
    )
    .map(
      (campo) => `
      <div class="hermanos-caidos__dato">
        <span class="hermanos-caidos__dato-etiqueta">
          ${campo.etiqueta}
        </span>

        <span class="hermanos-caidos__dato-valor">
          ${escaparHTML(campo.valor)}
        </span>
      </div>
    `,
    )
    .join("");
};

// Genera la tarjeta normal o la tarjeta expandida.
const generarTarjetaHermano = (persona) => {
  const id = escaparHTML(persona.id);
  const nombre = escaparHTML(persona.nombre);

  const estaExpandido = String(persona.id) === String(hermanoExpandidoId);

  // TARJETA NORMAL
  if (!estaExpandido) {
    return `
      <article
        class="hermanos-caidos__tarjeta"
        data-hermano-id="${id}"
      >
        <div class="hermanos-caidos__fotografia-contenedor">
          ${
            persona.fotografia
              ? `
                <img
                  class="hermanos-caidos__fotografia"
                  src="${escaparHTML(persona.fotografia)}"
                  alt="Fotografía de ${nombre}"
                  loading="lazy"
                >
              `
              : `
                <div class="hermanos-caidos__sin-fotografia">
                  <i class="fa-solid fa-cross"></i>
                </div>
              `
          }
        </div>

        <div class="hermanos-caidos__contenido">
          <h3 class="hermanos-caidos__nombre">${nombre}</h3>
          <p class="hermanos-caidos__recordacion">
            Grata recordación
          </p>
        </div>
      </article>
    `;
  }

  // TARJETA EXPANDIDA
  return `
    <article
      class="hermanos-caidos__tarjeta hermanos-caidos__tarjeta--expandida"
      data-hermano-id="${id}"
    >

      <div class="hermanos-caidos__perfil">
        <div class="hermanos-caidos__fotografia-contenedor">
          ${
            persona.fotografia
              ? `
                <img
                  class="hermanos-caidos__fotografia"
                  src="${escaparHTML(persona.fotografia)}"
                  alt="Fotografía de ${nombre}"
                >
              `
              : `
                <div class="hermanos-caidos__sin-fotografia">
                  <i class="fa-solid fa-cross"></i>
                </div>
              `
          }
        </div>
        <div class="hermanos-caidos__contenido">
          <h3 class="hermanos-caidos__nombre">${nombre}</h3>
          <p class="hermanos-caidos__recordacion">
            Grata recordación
          </p>

          <div class="hermanos-caidos__datos">
            ${generarDatosHermano(persona)}
          </div>
        </div>
      </div>

      <div class="hermanos-caidos__documento">
        ${
          persona.ficha
            ? `
              <figure class="hermanos-caidos__figura-ficha">
                <img
                  class="hermanos-caidos__ficha"
                  src="${escaparHTML(persona.ficha)}"
                  alt="Ficha de registro de ${nombre}"
                  loading="lazy"
                >
                <figcaption>
                  Ficha original de registro
                </figcaption>
              </figure>
            `
            : `
              <div class="hermanos-caidos__sin-ficha">
                <i class="fa-regular fa-file-image"></i>
                <p>Ficha de registro no disponible.</p>
              </div>
            `
        }
      </div>
    </article>
  `;
};

// Genera el conjunto completo de tarjetas.
const generarHermanosCaidos = (personas = []) => {
  hermanosCaidosDatosActuales = personas;
  let personasOrdenadas = [...personas];

  if (hermanoExpandidoId !== null) {
    const indice = personas.findIndex(
      (persona) => String(persona.id) === String(hermanoExpandidoId),
    );

    if (indice !== -1) {
      const inicioFila = Math.floor(indice / 4) * 4;
      const fila = personas.slice(inicioFila, inicioFila + 4);
      const seleccionada = fila.find(
        (persona) => String(persona.id) === String(hermanoExpandidoId),
      );

      const restantes = fila.filter(
        (persona) => String(persona.id) !== String(hermanoExpandidoId),
      );

      personasOrdenadas = [
        ...personas.slice(0, inicioFila),
        seleccionada,
        ...restantes,
        ...personas.slice(inicioFila + 4),
      ];
    }
  }

  if (!personas.length) {
    return `
      <div class="hermanos-caidos__vacio">
        <p>No hay registros disponibles.</p>
      </div>
    `;
  }

  return `
    <div class="hermanos-caidos__grid">
      ${personasOrdenadas.map(generarTarjetaHermano).join("")}
    </div>
  `;
};

// Conectar automáticamente los 15 enlaces del footer
const idsFooter = [
  "qsomos",
  "tycondiciones",
  "pdprivacidad",
  "visitas",
  "altares",
  "proseciones",
  "reliquias",
  "adquisiciones",
  "uniformes",
  "fundadores",
  "reconocimientos",
  "mfallecidos",
];

idsFooter.forEach((id) => {
  const enlace = document.getElementById(id);
  if (enlace) {
    enlace.addEventListener("click", (e) => {
      e.preventDefault();
      abrirSeccionFooter(id);
    });
  }
});

document.addEventListener("click", (e) => {
  // Evitar que al hacer clic en una imagen se cierre la tarjeta
  const imagen = e.target.closest(".footer__imagen, .fundador__figura");

  if (imagen) {
    e.preventDefault();
    abrirImagenFooter(imagen);
    return;
  }

  const tarjeta = e.target.closest(".hermanos-caidos__tarjeta");

  if (!tarjeta) return;

  const id = tarjeta.dataset.hermanoId;

  // Si se vuelve a pulsar la tarjeta abierta, se cierra
  hermanoExpandidoId = String(hermanoExpandidoId) === String(id) ? null : id;

  // Volver a generar el grid
  const seccion = tarjeta.closest(".hermanos-caidos__grid");

  seccion.outerHTML = generarHermanosCaidos(hermanosCaidosDatosActuales);
});

/* --------------------------------------------------------------------------------------------- */
/*                                                                                               */
/*                                       EVENTOS LISTENERS                                       */
/*                                                                                               */
/* --------------------------------------------------------------------------------------------- */

// Evento clic para el boton de cerrar la ventana.
overlayClose.addEventListener("click", cerrarOverlay);

// Evento clic para que muestre la infomación del recurso seleccionado...
document.addEventListener("click", (e) => {
  if (!e.target.closest(".overlay_categorias_donaciones button")) return;
  const btn = e.target;
  document
    .querySelectorAll(".overlay_categorias_donaciones button")
    .forEach((b) => b.classList.remove("active"));

  btn.classList.add("active");
  const categoria = btn.dataset.cat;
  cargarDonacionesOverlay(categoria);
});

// Evento clic para que muestre la infomación del recurso seleccionado...
document.addEventListener("click", (e) => {
  if (!e.target.closest(".overlay_categorias button")) return;
  const btn = e.target;
  document
    .querySelectorAll(".overlay_categorias button")
    .forEach((b) => b.classList.remove("active"));

  btn.classList.add("active");
  const categoria = btn.dataset.cat;
  cargarRecursosOverlay(categoria);
});

// Evento clic para los botones de la navbar de la ventana de recursos...
document
  .getElementById("categorias_donaciones")
  .addEventListener("click", (e) => {
    if (e.target.tagName !== "BUTTON") return;

    // Quitar active de todos
    document
      .querySelectorAll("#categorias_donaciones button")
      .forEach((btn) => btn.classList.remove("active"));

    // Activar el botón clickeado
    e.target.classList.add("active");

    // Obtener categoría
    const categoria = e.target.dataset.cat;
    console.log(categoria);

    // Filtrar
    filtrarPorCategoriaDonaciones(categoria);
  });

// Evento clic para mostrar la ventana de todos los recursos...
document
  .getElementById("btnVerTodo_donaciones")
  .addEventListener("click", abrirOverlayDonaciones);

// Evento clic para mostrar la ventana de todos los recursos...
document
  .getElementById("btnVerTodo_recursos")
  .addEventListener("click", abrirOverlayRecursos);

// Evento clic para los botones de la navbar de la ventana de recursos...
document
  .getElementById("categorias_recursos")
  .addEventListener("click", (e) => {
    if (e.target.tagName !== "BUTTON") return;

    // Quitar active de todos
    document
      .querySelectorAll(".btns_categories button")
      .forEach((btn) => btn.classList.remove("active"));

    // Activar el botón clickeado
    e.target.classList.add("active");

    // Obtener categoría
    const categoria = e.target.dataset.cat;
    // Filtrar
    filtrarPorCategoria(categoria);
  });

// Evento scroll para mostrar todos los recursos...
document.addEventListener(
  "scroll",
  () => {
    const lista = document.getElementById("listaMiniaturas");
    if (!lista) return;

    if (lista.scrollTop + lista.clientHeight >= lista.scrollHeight - 10) {
      if (indiceMiniaturas < recursosFiltrados.length) {
        cargarMasMiniaturas();
      }
    }
  },
  true,
);

// Evento clic para mostrar la ventana de todos las actividades...
document
  .getElementById("btnVerTodo_actividades")
  .addEventListener("click", abrirOverlayActividades);

const inputBuscar = document.querySelector(".buscar_calendario");

inputBuscar.addEventListener("input", (e) => {
  const texto = e.target.value.toLowerCase();
  buscarActividades(texto);
});

/* --------------------------------------------------------------------------------------------- */
/*                                                                                               */
/*                                           BUSCADOR                                            */
/*                                                                                               */
/* --------------------------------------------------------------------------------------------- */
document.addEventListener("input", (e) => {
  const texto = e.target.value?.toLowerCase();

  switch (e.target.id) {
    case "buscadorRecursos": {
      const filtrados = recursosFiltrados.filter(
        (r) =>
          r.titulo.toLowerCase().includes(texto) ||
          r.descripcion_corta.toLowerCase().includes(texto),
      );

      const lista = document.getElementById("listaMiniaturas");
      lista.innerHTML = filtrados
        .map(
          (r) => `
          <div class="miniatura_recurso" onclick="mostrarDetalleRecurso(${r.id})">
            <div class="thumb" style="background-image:url('${r.imagen}')"></div>
            <h4>${r.titulo}</h4>
          </div>
        `,
        )
        .join("");

      if (filtrados.length > 0) {
        mostrarDetalleRecurso(filtrados[0].id);
      }
      break;
    }

    case "buscadorActividades": {
      const actividades = document.querySelectorAll(
        ".overlay_actividades_lista .card_activity",
      );

      actividades.forEach((card) => {
        const titulo = card.dataset.titulo;
        card.style.display = titulo.includes(texto) ? "flex" : "none";
      });
      break;
    }

    case "buscadorDonaciones": {
      const filtrados = donacionesFiltradas.filter(
        (d) =>
          d.donante.toLowerCase().includes(texto) ||
          d.ofrenda.toLowerCase().includes(texto) ||
          d.descripcion.toLowerCase().includes(texto) ||
          d.id.toLowerCase().includes(texto) ||
          d.etiqueta.toLowerCase().includes(texto),
      );

      const grid_donaciones = document.getElementById(
        "overlay_donaciones_layout",
      );

      if (grid_donaciones) {
        grid_donaciones.innerHTML = filtrados.length
          ? filtrados.map(crearTarjetaDonacion).join("")
          : `<p>No se encontraron donaciones o movimientos que coincidan con "${e.target.value}".</p>`;
      }
      break;
    }
  }
});

// Evento clic del video de noticias...
video_noticias.addEventListener("click", () => {
  if (video.paused) {
    video.play();
  } else {
    video.pause(); // opcional: pausa si ya estaba reproduciendo
  }
});

/* --------------------------------------------------------------------------------------------- */
/*                                                                                               */
/*                                        INICIALIZACIÓN                                         */
/*                                                                                               */
/* --------------------------------------------------------------------------------------------- */
mostrarUltimos8_donativos(); /* Mostrar los ultimos 8 donacioens */
actualizarResumenDonaciones();
mostrarUltimos4(); /* Mostrar los ultimos 4 recursos */
filtrarPorCategoria("otros"); /* Filtramos los recursos en categoria OTROS */
cargarVideosActividades(); /* Cargamos las actividades */
renderCalendar(); /* Cargamos el calendario */

// Calendario.
(async () => {
  await cargarEventosCalendario();

  currentDate = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
  renderCalendar();

  const fechaHoyStr = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, "0")}-${String(hoy.getDate()).padStart(2, "0")}`;
  mostrarActividadesDelDia(fechaHoyStr);
  seleccionarDiaPorFecha(fechaHoyStr);
})();
