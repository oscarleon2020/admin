// Importar funciones modulares de Firebase desde las URLs CDN oficiales
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getFirestore, collection, onSnapshot, addDoc, deleteDoc, doc, updateDoc, query, orderBy } 
from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

// Configuración de Firebase
const firebaseConfig = {
    apiKey: "AIzaSyCYbkStDq5S0XXgo4JMUYEQJjjkZonZpnY",
    authDomain: "barberia0.firebaseapp.com",
    projectId: "barberia0",
    storageBucket: "barberia0.firebasestorage.app",
    messagingSenderId: "128903884707",
    appId: "1:128903884707:web:62a83784280e658e96b416",
    measurementId: "G-JGLJHZKBS0"
};

// Inicializar Firebase y Firestore
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// ==========================================
// 1. Navegación del Panel de Administración
// ==========================================
document.querySelectorAll('.menu li').forEach(item => {
    item.addEventListener('click', (e) => {
        document.querySelectorAll('.menu li').forEach(li => li.classList.remove('active'));
        document.querySelectorAll('.view-section').forEach(sec => sec.classList.remove('active'));
        
        e.currentTarget.classList.add('active');
        const targetId = e.currentTarget.getAttribute('data-target');
        const targetSection = document.getElementById(targetId);
        if (targetSection) {
            targetSection.classList.add('active');
        }
    });
});

// ==========================================
// 2. Gestión de Reservas en Tiempo Real
// ==========================================
const tablaReservas = document.querySelector('#tabla-reservas tbody');

if (tablaReservas) {
    const qReservas = query(collection(db, "reservas"), orderBy("fecha", "desc"));

    onSnapshot(qReservas, (snapshot) => {
        tablaReservas.innerHTML = '';
        
        if (snapshot.empty) {
            tablaReservas.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-muted);">No hay reservas registradas.</td></tr>`;
            return;
        }

        snapshot.forEach(docSnap => {
            const data = docSnap.data();
            const id = docSnap.id;
            const estado = data.estado || 'pendiente';
            
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${data.fecha || 'N/A'} <br><small>${data.hora || ''}</small></td>
                <td>${data.nombre || 'Sin nombre'}</td>
                <td>${data.telefono || 'Sin teléfono'}</td>
                <td>${data.servicio || 'General'}</td>
                <td>${data.barbero || 'Sin preferencia'}</td>
                <td><span class="badge ${estado}">${estado}</span></td>
                <td class="action-btns">
                    ${estado === 'pendiente' ? `
                        <button class="btn btn-primary" title="Aceptar" onclick="window.updateReserva('${id}', 'aceptada')"><i class="fas fa-check"></i></button>
                        <button class="btn btn-danger" title="Rechazar" onclick="window.updateReserva('${id}', 'rechazada')"><i class="fas fa-times"></i></button>
                    ` : ''}
                    ${estado === 'aceptada' ? `
                        <button class="btn btn-success" title="Marcar como atendida" onclick="window.updateReserva('${id}', 'atendida')"><i class="fas fa-flag-checkered"></i></button>
                    ` : ''}
                    <button class="btn btn-danger" title="Eliminar" onclick="window.deleteReserva('${id}')"><i class="fas fa-trash"></i></button>
                </td>
            `;
            tablaReservas.appendChild(tr);
        });
    }, (error) => {
        console.error("Error al escuchar reservas:", error);
    });
}

// Funciones globales vinculadas a las reservas para los botones HTML onclick
window.updateReserva = async (id, estado) => {
    try {
        await updateDoc(doc(db, "reservas", id), { estado });
    } catch (error) {
        console.error("Error al actualizar la reserva:", error);
        alert("No se pudo actualizar el estado.");
    }
};

window.deleteReserva = async (id) => {
    if(confirm('¿Estás seguro de eliminar esta reserva?')) {
        try {
            await deleteDoc(doc(db, "reservas", id));
        } catch (error) {
            console.error("Error al eliminar la reserva:", error);
            alert("No se pudo eliminar la reserva.");
        }
    }
};

// ==========================================
// 3. Gestión de Servicios (CRUD)
// ==========================================
const formServicio = document.getElementById('form-servicio');
const listaServicios = document.getElementById('lista-servicios');

if (formServicio) {
    formServicio.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
            await addDoc(collection(db, "servicios"), {
                nombre: document.getElementById('srv-nombre').value,
                descripcion: document.getElementById('srv-desc').value,
                precio: parseFloat(document.getElementById('srv-precio').value),
                imagenUrl: document.getElementById('srv-img').value
            });
            formServicio.reset();
            alert('Servicio agregado exitosamente.');
        } catch (error) {
            console.error("Error al agregar servicio:", error);
            alert("Error al guardar el servicio.");
        }
    });
}

if (listaServicios) {
    onSnapshot(collection(db, "servicios"), (snapshot) => {
        listaServicios.innerHTML = '';
        snapshot.forEach(docSnap => {
            const data = docSnap.data();
            listaServicios.innerHTML += `
                <div class="admin-card">
                    <img src="${data.imagenUrl}" alt="${data.nombre}">
                    <h4>${data.nombre} - $${data.precio}</h4>
                    <p>${data.descripcion}</p>
                    <button class="btn btn-danger" onclick="window.deleteDocItem('servicios', '${docSnap.id}')">Eliminar</button>
                </div>
            `;
        });
    });
}

// ==========================================
// 4. Gestión de Barberos (CRUD)
// ==========================================
const formBarbero = document.getElementById('form-barbero');
const listaBarberos = document.getElementById('lista-barberos');

if (formBarbero) {
    formBarbero.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
            await addDoc(collection(db, "barberos"), {
                nombre: document.getElementById('brb-nombre').value,
                especialidad: document.getElementById('brb-especialidad').value,
                descripcion: document.getElementById('brb-desc').value,
                imagenUrl: document.getElementById('brb-img').value
            });
            formBarbero.reset();
            alert('Barbero agregado exitosamente.');
        } catch (error) {
            console.error("Error al agregar barbero:", error);
            alert("Error al guardar el barbero.");
        }
    });
}

if (listaBarberos) {
    onSnapshot(collection(db, "barberos"), (snapshot) => {
        listaBarberos.innerHTML = '';
        snapshot.forEach(docSnap => {
            const data = docSnap.data();
            listaBarberos.innerHTML += `
                <div class="admin-card">
                    <img src="${data.imagenUrl}" alt="${data.nombre}">
                    <h4>${data.nombre}</h4>
                    <p><strong>${data.especialidad}</strong><br>${data.descripcion}</p>
                    <button class="btn btn-danger" onclick="window.deleteDocItem('barberos', '${docSnap.id}')">Eliminar</button>
                </div>
            `;
        });
    });
}

// ==========================================
// 5. Gestión de Promociones (CRUD)
// ==========================================
const formPromo = document.getElementById('form-promo');
const listaPromociones = document.getElementById('lista-promociones');

if (formPromo) {
    formPromo.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
            await addDoc(collection(db, "promociones"), {
                titulo: document.getElementById('prm-titulo').value,
                descripcion: document.getElementById('prm-desc').value,
                badge: document.getElementById('prm-badge').value
            });
            formPromo.reset();
            alert('Promoción agregada exitosamente.');
        } catch (error) {
            console.error("Error al agregar promoción:", error);
            alert("Error al guardar la promoción.");
        }
    });
}

if (listaPromociones) {
    onSnapshot(collection(db, "promociones"), (snapshot) => {
        listaPromociones.innerHTML = '';
        snapshot.forEach(docSnap => {
            const data = docSnap.data();
            listaPromociones.innerHTML += `
                <div class="admin-card">
                    <h4>${data.titulo} <span class="badge pendiente" style="float: right;">${data.badge}</span></h4>
                    <p style="margin-top: 10px;">${data.descripcion}</p>
                    <button class="btn btn-danger" style="margin-top: 10px;" onclick="window.deleteDocItem('promociones', '${docSnap.id}')">Eliminar</button>
                </div>
            `;
        });
    });
}

// Función global auxiliar para eliminar cualquier documento de Firestore
window.deleteDocItem = async (coleccion, id) => {
    if(confirm('¿Seguro que deseas eliminar este elemento?')) {
        try {
            await deleteDoc(doc(db, coleccion, id));
        } catch (error) {
            console.error("Error al eliminar documento:", error);
            alert("No se pudo eliminar el elemento.");
        }
    }
};