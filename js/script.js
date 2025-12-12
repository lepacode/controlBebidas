/**
       * =========================================
       * LOGICA DE LA APLICACIÓN
       * =========================================
       */

// --- Configuración & Estado ---
const CONFIG = {
    storageKey: 'control_bebidas_data',
    maxDrinks: 2, // Configurable por defecto
    animDuration: 1500
};

// Estado inicial
let invitados = [];

// --- Selectores DOM ---
const dom = {
    lista: document.getElementById('lista_invitados'),
    btnAgregar: document.getElementById('btn_abrir_agregar'),
    modal: document.getElementById('modal_form'),
    inputNombre: document.getElementById('input_nombre'),
    inputId: document.getElementById('input_id_edicion'),
    modalTitulo: document.getElementById('modal_titulo'),
    btnCancelar: document.getElementById('btn_cancelar'),
    btnAceptar: document.getElementById('btn_aceptar'),
    btnEliminar: document.getElementById('btn_eliminar'),
    toast: document.getElementById('toast')
};

// --- Inicialización ---
function init() {
    // Cargar datos (TODO: persistir a servidor en el futuro)
    const data = localStorage.getItem(CONFIG.storageKey);
    if (data) {
        invitados = JSON.parse(data);
        renderizarListaCompleta();
    }

    setupEventListeners();
}

function setupEventListeners() {
    // Abrir modal agregar
    dom.btnAgregar.addEventListener('click', () => abrirModal('agregar'));

    // Cerrar modal
    dom.btnCancelar.addEventListener('click', cerrarModal);

    // Guardar (Agregar o Editar)
    dom.btnAceptar.addEventListener('click', manejarGuardado);

    // Eliminar
    dom.btnEliminar.addEventListener('click', manejarEliminacion);

    // Teclado en inputs
    dom.inputNombre.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') manejarGuardado();
        if (e.key === 'Escape') cerrarModal();
    });

    // Cerrar modal con ESC global
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && dom.modal.classList.contains('control_bebidas__modal_backdrop_visible')) {
            cerrarModal();
        }
    });
}

// --- Lógica de Negocio ---

function generarCodigoUnico() {
    let codigo;
    let existe = true;
    // Evitar bucle infinito si se llena (poco probable con 900 combinaciones y uso local)
    let intentos = 0;

    while (existe && intentos < 2000) {
        // Generar 100 - 999
        codigo = Math.floor(Math.random() * 900) + 100;
        existe = invitados.some(i => i.codigo === codigo);
        intentos++;
    }
    return codigo;
}

function guardarDatosLocalmente() {
    // TODO: persistir a servidor (POST /api/guests)
    localStorage.setItem(CONFIG.storageKey, JSON.stringify(invitados));
}

// --- UI & Renderizado ---

function renderizarListaCompleta() {
    dom.lista.innerHTML = '';
    invitados.forEach(inv => {
        const el = crearElementoInvitado(inv);
        dom.lista.appendChild(el);
    });
}

function crearElementoInvitado(invitado) {
    const li = document.createElement('li');
    li.className = 'control_bebidas__lista_item';
    li.id = `invitado-${invitado.id}`;
    li.setAttribute('data-id', invitado.id);

    // Estructura actualizada: Top (Nombre/Código) + Bottom (Botones Texto)
    li.innerHTML = `
                <div class="control_bebidas__item_top">
                    <span class="control_bebidas__nombre">${invitado.nombre}</span>
                    <div class="control_bebidas__codigo_container">
                        <span class="control_bebidas__codigo_label">código asignado:</span>
                        <span class="control_bebidas__codigo">${invitado.codigo}</span>
                    </div>
                </div>
                
                <div class="control_bebidas__item_actions">
                    <button class="control_bebidas__btn_texto control_bebidas__btn_editar" onclick="abrirModal('editar', '${invitado.id}')">
                        Editar
                    </button>
                </div>
            `;
    return li;
}

// --- Manejo de Modales ---

function abrirModal(modo, id = null) {
    dom.inputNombre.value = '';
    dom.inputId.value = '';

    if (modo === 'agregar') {
        dom.modalTitulo.textContent = 'Ingresa el nombre';
        dom.btnEliminar.style.display = 'none';
        dom.btnAceptar.textContent = 'Aceptar';
    } else if (modo === 'editar' && id) {
        const invitado = invitados.find(i => i.id === id);
        if (!invitado) return;

        dom.modalTitulo.textContent = 'Editar invitado';
        dom.inputNombre.value = invitado.nombre;
        dom.inputId.value = invitado.id;
        dom.btnEliminar.style.display = 'block';
        dom.btnAceptar.textContent = 'Guardar';
    }

    dom.modal.classList.add('control_bebidas__modal_backdrop_visible');
    dom.modal.setAttribute('aria-hidden', 'false');
    // Foco al input tras pequeña espera para la transición
    setTimeout(() => dom.inputNombre.focus(), 100);
}

function cerrarModal() {
    dom.modal.classList.remove('control_bebidas__modal_backdrop_visible');
    dom.modal.setAttribute('aria-hidden', 'true');
}

// --- CRUD Handlers ---

function manejarGuardado() {
    const nombre = dom.inputNombre.value.trim();
    const idEdicion = dom.inputId.value;

    if (!nombre) {
        // Validación simple: shake animation en input podría ir aquí
        dom.inputNombre.style.borderColor = 'var(--danger)';
        setTimeout(() => dom.inputNombre.style.borderColor = '', 1000);
        return;
    }

    if (idEdicion) {
        // Modo Edición
        const idx = invitados.findIndex(i => i.id === idEdicion);
        if (idx !== -1) {
            invitados[idx].nombre = nombre;
            guardarDatosLocalmente();
            renderizarListaCompleta(); // Simple re-render
        }
    } else {
        // Modo Agregar
        const nuevoInvitado = {
            id: crypto.randomUUID(), // Generador UUID nativo
            nombre: nombre,
            codigo: generarCodigoUnico(),
            drinks_remaining: CONFIG.maxDrinks
        };

        invitados.push(nuevoInvitado);
        guardarDatosLocalmente();

        // Agregar al DOM con animación
        const el = crearElementoInvitado(nuevoInvitado);
        dom.lista.appendChild(el); // Añadir al final (arriba del botón visualmente)

        // Scroll suave al centro y resaltado
        setTimeout(() => {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            el.classList.add('control_bebidas__lista_item--highlight');

            // Quitar resaltado después de 1500ms
            setTimeout(() => {
                el.classList.remove('control_bebidas__lista_item--highlight');
            }, 1500);
        }, 100);

        mostrarToast();
    }

    cerrarModal();
}

function manejarEliminacion() {
    const id = dom.inputId.value;
    if (confirm('¿Estás seguro de eliminar a este invitado?')) {
        // Transición de salida
        const el = document.getElementById(`invitado-${id}`);
        if (el) {
            el.style.transform = 'translateX(20px)';
            el.style.opacity = '0';

            setTimeout(() => {
                invitados = invitados.filter(i => i.id !== id);
                guardarDatosLocalmente();
                renderizarListaCompleta();
                cerrarModal();
            }, 250); // Coincide con CSS transition
        }
    }
}

// --- Funcionalidades Extras ---

function mostrarToast() {
    dom.toast.classList.add('control_bebidas__toast_visible');
    setTimeout(() => {
        dom.toast.classList.remove('control_bebidas__toast_visible');
    }, 1500);
}

function redeemCode(codigo) {
    // Utilidad para consola o futuro escaner QR
    const invitado = invitados.find(i => i.codigo == codigo);
    if (!invitado) return "Código inválido";
    if (invitado.drinks_remaining <= 0) return "Sin tragos disponibles";

    invitado.drinks_remaining--;
    guardarDatosLocalmente();
    renderizarListaCompleta();
    return `Trago canjeado. Restan: ${invitado.drinks_remaining}`;
}

// Iniciar app
document.addEventListener('DOMContentLoaded', init);
