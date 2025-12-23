/* --------------------------------------------------------------------------------------------- */
/*                                                                                               */
/*                                      VARIABLES GLOBALES                                       */
/*                                                                                               */
/* --------------------------------------------------------------------------------------------- */

const overlay = document.getElementById("overlay");
const overlayContent = document.getElementById("overlayContent");
const overlayClose = document.getElementById("overlayClose");

let recursosFiltrados = [];
let indiceMiniaturas = 0;
const cantidadMiniaturas = 20;

const calendarGrid = document.querySelector("#calendar__grid");
const monthTitle = document.querySelector(".calendar__actions h3");
const btnPrev = document.querySelector(".mes_anterior");
const btnNext = document.querySelector(".mes_siguiente");

// Fecha inicial
let currentDate = new Date(2025, 11); // Diciembre 2025 (mes 11)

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
/*                                     RECURSOS O INVENTARIO                                     */
/*                                                                                               */
/* --------------------------------------------------------------------------------------------- */
// Funcion que lee el Json de los recursos o inventarios...
const cargarRecursos = async () => {
  const respuesta = await fetch("../JSON/recursos.json");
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
      <div class="detalle_imagen" style="background-image:url('${r.imagen}')"></div>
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
  const res = await fetch("../JSON/actividades.json");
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

  overlayContent.innerHTML = `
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
  `;

  overlay.classList.add("active");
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

// Cargar JSON
const cargarEventosCalendario = async () => {
  const res = await fetch("../JSON/calendario.json");
  actividadesData = await res.json();
};

// Renderizar calendario con conteo
const renderCalendar = () => {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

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
btnPrev.addEventListener("click", () => {
  currentDate.setMonth(currentDate.getMonth() - 1);
  renderCalendar();
});

// Botón mes siguiente
btnNext.addEventListener("click", () => {
  currentDate.setMonth(currentDate.getMonth() + 1);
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

  // opcional: hacer scroll hasta el día
  diaElemento.scrollIntoView({ behavior: "smooth", block: "center" });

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

/* --------------------------------------------------------------------------------------------- */
/*                                                                                               */
/*                                    VENTANAS DE INFORMACION                                    */
/*                                                                                               */
/* --------------------------------------------------------------------------------------------- */

// Función que abre la ventana...
const abrirOverlay = (html) => {
  overlayContent.innerHTML = html;
  overlay.classList.add("active");
};

// Función que cierra la ventana...
const cerrarOverlay = () => {
  overlay.classList.remove("active");

  // Limpia el contenido después de la animación
  setTimeout(() => {
    overlayContent.innerHTML = "";
  }, 400);
};

/* --------------------------------------------------------------------------------------------- */
/*                                                                                               */
/*                                         PIE DE PAGINA                                         */
/*                                                                                               */
/* --------------------------------------------------------------------------------------------- */

let quienessomos = `
    <h2>¿Quiénes Somos?</h2>
    <p>
      La Hermandad del Santo Entierro de Cristo es una comunidad de fe y servicio
      profundamente arraigada en la tradición católica. Desde su fundación, hemos
      caminado juntos como hermanos y hermanas, guiados por la esperanza en la
      resurrección y el amor de Dios manifestado en Jesucristo. Nuestra misión es
      mantener viva la devoción al misterio de la Pasión, Muerte y Resurrección del
      Señor, mostrando en cada procesión parte del calvario de Jesús y fortaleciendo
      la fe de nuestro pueblo.
    </p>

    <p>
      A lo largo de los años, la Hermandad ha sido testigo de innumerables momentos
      de gracia: celebraciones solemnes, encuentros comunitarios, obras de caridad y
      la incorporación de nuevas generaciones que han asumido con entusiasmo el
      compromiso de servir. Hemos perseverado en medio de dificultades, siempre con
      la certeza de que nuestra labor no es en vano, sino que contribuye al bien de
      la comunidad y a la transmisión de nuestra fe católica.
    </p>

    <p>
      Nuestra historia está marcada por la fidelidad y la entrega. En 49 años de vida
      hemos acompañado a la parroquia en cada actividad, apoyando la pastoral y
      extendiendo nuestra misión a otras comunidades. Hemos tenido la bendición de
      participar en momentos históricos, como la canonización de San Óscar Romero,
      donde el Papa Francisco bendijo nuestra primera acta con la firma y sello de
      nuestro fundador, hoy santo. Este hecho nos recuerda que nuestra Hermandad
      tiene un origen sagrado y un llamado especial a continuar la obra de Dios en
      nuestra parroquia.
    </p>

    <p>
      La Hermandad no es solo un grupo de servidores, sino una familia espiritual que
      acoge a todos los que desean vivir su fe de manera auténtica y comunitaria.
      Invitamos a cada persona a unirse, a compartir sus intenciones, a agradecer los
      favores recibidos y a pedir oración, porque creemos que la fuerza de la
      comunidad se manifiesta cuando caminamos juntos en la fe.
    </p>

    <p>
      Asimismo, reconocemos que la misión de la Hermandad requiere esfuerzo y
      recursos. Por ello, con respeto y gratitud, abrimos también la posibilidad de
      que quienes deseen colaborar con una donación puedan hacerlo. No importa la
      cantidad: ya sea un centavo, dos, tres o cinco, cada aporte es recibido con
      gratitud y destinado al bien de nuestra comunidad, para que podamos seguir
      llevando nuestra fe católica y mostrando parte del calvario de Jesús en cada
      procesión.
    </p>

    <p>
      Hoy, mirando hacia el futuro y preparándonos para nuestras bodas de oro, nos
      comprometemos a que los 50 años de la Hermandad no sean solo una celebración,
      sino el inicio de una nueva etapa, con una imagen renovada y fortalecida, que
      continúe sirviendo a Dios y a la comunidad con dignidad, esperanza y amor.
    </p>
  `;

let terminosycondiciones = `
    <h2>Términos y Condiciones</h2>
    <h3>1. Uso del sitio web</h3>
    <p>Este sitio web de la Hermandad del Santo Entierro está destinado a compartir información, noticias, actividades y mensajes de fe católica. Al acceder y utilizar este sitio, aceptás hacerlo con respeto, sin alterar ni utilizar indebidamente sus contenidos.</p>

    <h3>2. Contenido</h3>
    <p>Todos los textos, imágenes, videos y materiales publicados son propiedad de la Hermandad o han sido compartidos con autorización. No está permitido copiarlos, modificarlos o distribuirlos sin consentimiento previo.</p>

    <h3>3. Intenciones y mensajes</h3>
    <p>Los mensajes enviados a través de los formularios de contacto (intenciones, agradecimientos, peticiones de oración) serán tratados con respeto y presentados en comunidad. La Hermandad se reserva el derecho de moderar o no publicar mensajes que sean ofensivos, inapropiados o contrarios a la fe católica.</p>

    <h3>4. Donaciones</h3>
    <p>Las donaciones recibidas, sin importar la cantidad, serán destinadas al fortalecimiento de la comunidad y a la misión de la Hermandad: llevar nuestra fe católica y mostrar parte del calvario de Jesús en cada procesión. Toda ayuda es recibida con gratitud y transparencia.</p>

    <h3>5. Privacidad</h3>
    <p>La información personal compartida (nombre, correo electrónico, intenciones) será utilizada únicamente para fines comunitarios y no será divulgada a terceros sin autorización.</p>

    <h3>6. Responsabilidad</h3>
    <p>La Hermandad no se hace responsable por el uso indebido del sitio ni por enlaces externos que puedan aparecer en él. El visitante es responsable de navegar con respeto y prudencia.</p>

    <h3>7. Modificaciones</h3>
    <p>La Hermandad se reserva el derecho de actualizar estos Términos y Condiciones en cualquier momento, para reflejar mejor su misión y las necesidades de la comunidad.</p>
  `;

let politicasdeprivacidad = `
    <h2>Política de Privacidad</h2>
    <h3>1. Información recopilada</h3>
    <p>La Hermandad del Santo Entierro puede recibir información personal como nombre, correo electrónico e intenciones enviadas a través de los formularios de contacto.</p>

    <h3>2. Uso de la información</h3>
    <p>La información compartida será utilizada únicamente para fines comunitarios: presentar intenciones en oración, responder mensajes y fortalecer la misión de la Hermandad.</p>

    <h3>3. Confidencialidad</h3>
    <p>Los datos personales no serán divulgados a terceros sin autorización expresa. Se tratarán siempre con respeto y discreción.</p>

    <h3>4. Donaciones</h3>
    <p>Los datos relacionados con donaciones serán manejados con transparencia y destinados exclusivamente al bien de la comunidad y a la misión de llevar nuestra fe católica en cada procesión.</p>

    <h3>5. Seguridad</h3>
    <p>Se tomarán medidas razonables para proteger la información compartida, aunque el uso de internet nunca garantiza seguridad absoluta.</p>

    <h3>6. Enlaces externos</h3>
    <p>Este sitio puede contener enlaces a páginas externas. La Hermandad no se responsabiliza por las políticas de privacidad de sitios ajenos.</p>

    <h3>7. Actualizaciones</h3>
    <p>La Hermandad se reserva el derecho de actualizar esta Política de Privacidad en cualquier momento, para reflejar mejor su misión y las necesidades de la comunidad.</p>
  `;
/* --------------------------------------------------------------------------------------------- */
/*                                                                                               */
/*                                       EVENTOS LISTENERS                                       */
/*                                                                                               */
/* --------------------------------------------------------------------------------------------- */

// Evento clic para el boton de cerrar la ventana.
overlayClose.addEventListener("click", cerrarOverlay);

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

// Eventos
qsomos.addEventListener("click", () => {
  abrirOverlay(quienessomos);
});

tycondiciones.addEventListener("click", () => {
  abrirOverlay(terminosycondiciones);
});

pdprivacidad.addEventListener("click", () => {
  abrirOverlay(politicasdeprivacidad);
});

/* --------------------------------------------------------------------------------------------- */
/*                                                                                               */
/*                                     BUSCADOR EN VENTANAS                                      */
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

//==========================================================================================================================================================================
//==========================================================================================================================================================================
//==========================================================================================================================================================================
//==========================================================================================================================================================================
//==========================================================================================================================================================================
//==========================================================================================================================================================================
//==========================================================================================================================================================================
//==========================================================================================================================================================================
//==========================================================================================================================================================================
//==========================================================================================================================================================================
//==========================================================================================================================================================================
//==========================================================================================================================================================================
//==========================================================================================================================================================================
//==========================================================================================================================================================================
//==========================================================================================================================================================================
//==========================================================================================================================================================================
//==========================================================================================================================================================================
//==========================================================================================================================================================================
//==========================================================================================================================================================================
//==========================================================================================================================================================================
//==========================================================================================================================================================================
//==========================================================================================================================================================================
//==========================================================================================================================================================================
//==========================================================================================================================================================================
//==========================================================================================================================================================================
//==========================================================================================================================================================================
//==========================================================================================================================================================================
//==========================================================================================================================================================================
//==========================================================================================================================================================================
//==========================================================================================================================================================================
//==========================================================================================================================================================================
//==========================================================================================================================================================================
//==========================================================================================================================================================================

// PDF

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
  const dias = [
    "Domingo",
    "Lunes",
    "Martes",
    "Miércoles",
    "Jueves",
    "Viernes",
    "Sábado",
  ];
  return dias[new Date(fecha).getDay()];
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
                        Programación de actividades para el año 2026 <br> Hermandad Del Santo Entierro De Cristo, Usulután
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

  // Medir altura del título
  const titulo = pagina.querySelector(".nombre_mes");
  const alturaTitulo = titulo ? titulo.offsetHeight : 0;

  // Altura útil para filas
  const ALTURA_MAX_FILAS = 1056 - alturaTitulo - 120;

  dias.forEach((fecha) => {
    const actividades = datosMes[fecha] || [];
    const nombreDia = obtenerNombreDia(fecha);

    const filaHTML = generarFilaDia(fecha, nombreDia, actividades);
    const temp = document.createElement("div");
    temp.innerHTML = filaHTML;
    const filaNodo = temp.firstElementChild;

    filasContainer.appendChild(filaNodo);

    const alturaFilas = filasContainer.offsetHeight;

    if (alturaFilas > ALTURA_MAX_FILAS) {
      filasContainer.removeChild(filaNodo);

      const nuevaPagina = crearPaginaMes(nombreMes, año, false);
      nuevaPagina.style.pageBreakBefore = "always";

      contenedor.appendChild(nuevaPagina);

      filasContainer = nuevaPagina.querySelector(".filas");
      filasContainer.appendChild(filaNodo);

      pagina = nuevaPagina;
    }
  });
}

/* ------------------ CONTROLADOR PRINCIPAL ------------------ */

function generarPDFCompleto(json) {
  const contenedor = document.getElementById("contenedor_pdf");

  // ✅ Limpiar antes de generar
  contenedor.innerHTML = "";

  contenedor.appendChild(generarPortada());

  const meses = agruparPorMes(json);

  Object.keys(meses).forEach((nombreMes) => {
    generarPaginasPorAltura(nombreMes, 2026, meses[nombreMes]);
  });
}

async function cargarJSON() {
  const response = await fetch("../JSON/calendario.json");
  const json = await response.json();
  generarPDFCompleto(json);
}

document
  .getElementById("btnDescargarPDF")
  .addEventListener("click", async () => {
    const response = await fetch("../JSON/calendario.json");
    const json = await response.json();

    generarPDFCompleto(json);

    // esperar a que las imágenes carguen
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
  });
