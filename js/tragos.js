// DATOS SIMULADOS
let database_guests = [
    { name: "Lucía García", id: 127, drinks: 3 },
    { name: "Diego Martínez", id: 248, drinks: 2 },
    { name: "Mariana Rojas", id: 331, drinks: 0 },
    { name: "Lucas Fernández", id: 406, drinks: 1 },
    { name: "Valentina Cruz", id: 559, drinks: 3 },
    { name: "Javier López", id: 612, drinks: 2 },
    { name: "Sofía Méndez", id: 784, drinks: 3 },
    { name: "Carlos Ruiz", id: 890, drinks: 1 },
    { name: "Ana Torres", id: 915, drinks: 3 },
    { name: "Pedro Sanchez", id: 102, drinks: 0 }
];

// Estado global para el invitado actual en el modal
let current_guest_id = null;
const MAX_DRINKS = 3;
// Variable para guardar el ID del último invitado registrado (usado para el scroll)
let last_registered_guest_id = null;

// REFERENCIAS DOM
const container = document.getElementById('list_container');
const searchInput = document.getElementById('input_search');
const noResultsMsg = document.getElementById('no_results_msg');

// MODAL DOM REFERENCES
const mainModalOverlay = document.getElementById('main_modal_overlay');
const mainModalContent = document.getElementById('main_modal_content');
const mainModalHeader = document.getElementById('main_modal_header');
const mainModalMessage = document.getElementById('main_modal_message');
const mainModalDrinksCount = document.getElementById('main_modal_drinks_count');
const mainModalActions = document.getElementById('main_modal_actions');
const successModalOverlay = document.getElementById('success_modal_overlay');
const successModalNewCount = document.getElementById('success_modal_new_count');

// =======================================
// UTILIDAD: NORMALIZACIÓN DE TEXTO
// =======================================

/**
 * Normaliza una cadena de texto a minúsculas y elimina acentos.
 * @param {string} str La cadena a normalizar.
 * @returns {string} La cadena normalizada.
 */
function normalize_string(str) {
    if (!str) return '';
    // 1. Convertir a minúsculas
    let lowerStr = str.toLowerCase();
    // 2. Normalizar para descomponer caracteres acentuados (NFD)
    // 3. Eliminar los diacríticos (ej. 'á' -> 'a')
    return lowerStr.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}


// RENDERIZAR LA LISTA DE INVITADOS
function render_guests(data) {
    container.innerHTML = '';

    if (data.length === 0) {
        noResultsMsg.style.display = 'block';
    } else {
        noResultsMsg.style.display = 'none';
    }

    data.forEach(guest => {
        // Lógica de círculos
        let circlesHtml = '';
        for (let i = 0; i < MAX_DRINKS; i++) {
            const activeClass = i < guest.drinks ? 'drink_circle_active' : '';
            circlesHtml += `<div class="drink_circle ${activeClass}"></div>`;
        }

        // Se usa el ID como identificador único: id="guest-${guest.id}" para el scroll
        const cardHtml = `
                    <div class="card_item" id="guest-${guest.id}" onclick="open_main_modal(${guest.id})">
                        <div class="card_main_content">
                            <div class="card_name">${guest.name}</div>
                            <div class="card_info_right">
                                <span class="card_label_number">NÚMERO ASIGNADO</span>
                                <span class="card_number_value">${guest.id}</span>
                            </div>
                        </div>
                        <div class="card_footer">
                            <span class="card_drinks_text">Bebidas disponibles: <strong>${guest.drinks}</strong></span>
                            <div class="card_drinks_indicator">
                                ${circlesHtml}
                            </div>
                        </div>
                    </div>
                `;
        container.insertAdjacentHTML('beforeend', cardHtml);
    });
}


// FILTRADO (Nombre, Apellido o ID - Flexible)
function filter_guests(e) {
    const rawTerm = e.target.value.trim();

    if (rawTerm === '') {
        render_guests(database_guests);
        return;
    }

    // Normalizar el término de búsqueda y dividir en palabras clave (ej. "ruiz lucía" -> ["ruiz", "lucia"])
    const normalizedTerm = normalize_string(rawTerm);
    const searchKeywords = normalizedTerm.split(/\s+/).filter(keyword => keyword.length > 0);

    const filtered = database_guests.filter(guest => {

        // 1. Verificar por ID (simplemente si el término crudo está incluido)
        if (guest.id.toString().includes(rawTerm)) {
            return true;
        }

        // 2. Verificar por Nombre (búsqueda flexible: sin orden, sin acentos, sin mayúsculas)
        const normalizedGuestName = normalize_string(guest.name);

        // Se verifica que TODAS las palabras clave buscadas estén presentes en el nombre.
        const allKeywordsMatch = searchKeywords.every(keyword => {
            return normalizedGuestName.includes(keyword);
        });

        return allKeywordsMatch;
    });

    render_guests(filtered);
}

// =======================================
// LÓGICA DE MODALES
// =======================================

// 1. ABRIR MODAL PRINCIPAL (Confirmación / No Disponible)
function open_main_modal(guestId) {
    const guest = database_guests.find(g => g.id === guestId);
    if (!guest) return;

    current_guest_id = guestId; // Guardar el ID para usarlo en la acción

    // Limpiar modificadores y contenido previo
    mainModalContent.className = 'modal_content';
    mainModalDrinksCount.className = 'modal_drinks_count';
    mainModalActions.innerHTML = '';

    mainModalHeader.textContent = guest.name;

    if (guest.drinks > 0) {
        // --- ESTADO DISPONIBLE (Confirmación) ---
        mainModalMessage.innerHTML = `${guest.drinks} bebidas disponibles.<br>¿Desea entregar una bebida?`;
        mainModalDrinksCount.textContent = guest.drinks;

        // Botones Aceptar y Cancelar
        mainModalActions.innerHTML = `
                    <button class="modal_button modal_button_cancel" onclick="close_main_modal()">Cancelar</button>
                    <button class="modal_button modal_button_accept" onclick="handle_accept_drink()">Aceptar</button>
                `;

    } else {
        // --- ESTADO NO DISPONIBLE (Alerta) ---
        mainModalContent.classList.add('modal_content_unavailable');
        mainModalDrinksCount.classList.add('modal_drinks_count_unavailable');

        mainModalMessage.innerHTML = `El invitado ya no tiene bebidas disponibles.`;
        mainModalDrinksCount.textContent = guest.drinks;

        // Botón Aceptar (cerrar)
        mainModalActions.innerHTML = `
                    <button class="modal_button modal_button_error" onclick="close_main_modal()">Aceptar</button>
                `;
    }

    mainModalOverlay.classList.add('modal_overlay_active');
}

// 2. CERRAR MODAL PRINCIPAL
function close_main_modal() {
    mainModalOverlay.classList.remove('modal_overlay_active');
    current_guest_id = null; // Reseteamos el invitado actual
}

// 3. ABRIR MODAL DE ÉXITO
function open_success_modal(newCount) {
    successModalNewCount.textContent = newCount;
    successModalOverlay.classList.add('modal_overlay_active');
}

// 4. CERRAR MODAL DE ÉXITO (Punto de reinicio de la interfaz y scroll con resaltado)
function close_success_modal() {
    successModalOverlay.classList.remove('modal_overlay_active');

    // 1. Lógica de limpieza y re-renderización
    searchInput.value = ''; // Limpiar el input de búsqueda
    render_guests(database_guests); // Mostrar la lista completa

    // 2. Scroll al último invitado registrado (si existe un ID guardado)
    if (last_registered_guest_id !== null) {
        // Esperamos un pequeño momento para asegurar que el re-renderizado del DOM se complete
        setTimeout(() => {
            const cardElement = document.getElementById(`guest-${last_registered_guest_id}`);
            if (cardElement) {
                // Aplicamos el scroll suave, centrado en la pantalla
                cardElement.scrollIntoView({ behavior: 'smooth', block: 'center' });

                // AÑADIDO: Resaltado temporal
                // Agregamos la clase de resaltado inmediatamente
                cardElement.classList.add('card_item_highlight');

                // Quitamos la clase de resaltado después de 1500ms (1.5 segundos)
                setTimeout(() => {
                    cardElement.classList.remove('card_item_highlight');
                }, 1500);
            }
            // 3. Limpiar la variable de tracking después de intentar el scroll
            last_registered_guest_id = null;
        }, 100);
    } else {
        // Si no hay ID, limpiamos por si acaso
        last_registered_guest_id = null;
    }
}


// 5. MANEJO DE LA ACCIÓN DE ENTREGA (Actualización de Datos)
function handle_accept_drink() {
    if (current_guest_id === null) return;

    const guestIndex = database_guests.findIndex(g => g.id === current_guest_id);

    if (guestIndex !== -1 && database_guests[guestIndex].drinks > 0) {
        // Capturamos el ID del invitado que acaba de recibir la bebida ANTES de cerrar el modal principal
        last_registered_guest_id = current_guest_id;

        // Reducir la bebida
        database_guests[guestIndex].drinks -= 1;
        const newCount = database_guests[guestIndex].drinks;

        // 1. Cerrar modal de confirmación (esto resetea current_guest_id)
        close_main_modal();

        // 2. Mostrar modal de éxito
        open_success_modal(newCount);
    } else {
        // Fallback
        close_main_modal();
    }
}


// EVENT LISTENERS
searchInput.addEventListener('input', filter_guests);

// Permitir cerrar el modal principal haciendo click fuera (en el overlay)
mainModalOverlay.addEventListener('click', (e) => {
    if (e.target === mainModalOverlay) {
        close_main_modal();
    }
});

// INICIALIZACIÓN
render_guests(database_guests);