/**
 * DATOS DE EJEMPLO
 * Estrictamente los solicitados en el prompt.
 */
const datosInvitados = [
    { id: 1, nombre: "Lucía García", numero: 127 },
    { id: 2, nombre: "Diego Martínez", numero: 248 },
    { id: 3, nombre: "Mariana Rojas", numero: 331 },
    { id: 4, nombre: "Lucas Fernández", numero: 406 },
    { id: 5, nombre: "Valentina Cruz", numero: 559 },
    { id: 6, nombre: "Mateo López", numero: 701 }
];

// Referencias al DOM
const listaContenedor = document.getElementById('lista_invitados');
const inputBusqueda = document.getElementById('input_busqueda');
const mensajeVacio = document.getElementById('mensaje_sin_resultados');

/**
 * FUNCIÓN: Crear Tarjeta de Invitado (Solo Lectura)
 * Genera el DOM de forma segura usando textContent y createElement.
 */
function crearTarjetaInvitado(invitado) {
    const li = document.createElement('li');
    li.className = 'lista__item';
    li.setAttribute('role', 'listitem');
    // Eliminado tabindex y eventos de clic para ser Read Only
    li.setAttribute('aria-label', `Invitado ${invitado.nombre}, número asignado ${invitado.numero}.`);
    li.dataset.nombre = invitado.nombre.toLowerCase(); // Para búsqueda rápida

    // Contenedor Info (Izquierda) - Solo Nombre
    const divInfo = document.createElement('div');
    divInfo.className = 'lista__info';

    const spanNombre = document.createElement('span');
    spanNombre.className = 'lista__nombre';
    spanNombre.textContent = invitado.nombre;

    divInfo.appendChild(spanNombre);

    // Contenedor Derecha (Grupo Número)
    const divDerecha = document.createElement('div');
    divDerecha.className = 'lista__derecha';

    // Grupo Vertical: Label + Número
    const divGrupoNumero = document.createElement('div');
    divGrupoNumero.className = 'lista__grupo_numero';

    const spanEtiqueta = document.createElement('span');
    spanEtiqueta.className = 'lista__etiqueta_numero';
    spanEtiqueta.textContent = 'NÚMERO ASIGNADO';

    const spanNumero = document.createElement('span');
    spanNumero.className = 'lista__numero';
    spanNumero.textContent = invitado.numero; // Sin el numeral #

    divGrupoNumero.appendChild(spanEtiqueta);
    divGrupoNumero.appendChild(spanNumero);

    // Se ha eliminado el icono de check y la lógica de interacción

    divDerecha.appendChild(divGrupoNumero);

    // Armar tarjeta
    li.appendChild(divInfo);
    li.appendChild(divDerecha);

    return li;
}

/**
 * FUNCIÓN: Renderizar Lista Inicial
 */
function renderizarLista() {
    // Limpiar lista (aunque esté vacía al inicio)
    listaContenedor.innerHTML = '';

    const fragmento = document.createDocumentFragment();

    datosInvitados.forEach(dato => {
        const tarjeta = crearTarjetaInvitado(dato);
        fragmento.appendChild(tarjeta);
    });

    listaContenedor.appendChild(fragmento);
}

/**
 * FUNCIÓN: Filtrar Lista
 * Oculta o muestra elementos del DOM según el input.
 */
function filtrarLista(evento) {
    const textoBusqueda = evento.target.value.toLowerCase().trim();
    const items = listaContenedor.getElementsByClassName('lista__item');
    let hayResultados = false;

    Array.from(items).forEach(item => {
        const nombreItem = item.dataset.nombre;

        if (nombreItem.includes(textoBusqueda)) {
            item.style.display = 'flex';
            hayResultados = true;
        } else {
            item.style.display = 'none';
        }
    });

    // Mostrar mensaje si no hay resultados visuales
    if (!hayResultados) {
        mensajeVacio.style.display = 'block';
    } else {
        mensajeVacio.style.display = 'none';
    }
}

// Inicialización
document.addEventListener('DOMContentLoaded', () => {
    renderizarLista();
    // Listener para búsqueda en tiempo real
    inputBusqueda.addEventListener('input', filtrarLista);
});
