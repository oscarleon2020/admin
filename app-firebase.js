// Importar funciones modulares de Firebase desde las URLs CDN oficiales
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getFirestore, collection, onSnapshot, addDoc } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

// Tu configuración real de Firebase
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

// Referencias a los contenedores en el HTML
const contenedorServicios = document.getElementById('contenedor-servicios');
const contenedorBarberos = document.getElementById('contenedor-barberos');
const contenedorPromociones = document.getElementById('contenedor-promociones');

// ==========================================
// 1. CARGAR SERVICIOS 
// ==========================================
if(contenedorServicios) {
    onSnapshot(collection(db, "servicios"), (snapshot) => {
        contenedorServicios.innerHTML = '';
        snapshot.forEach((doc) => {
            const data = doc.data();
            contenedorServicios.innerHTML += `
                <div class="card reveal active">
                    <div style="width: 100%; height: 250px; overflow: hidden;">
                        <img src="${data.imagenUrl}" alt="${data.nombre}" 
                             style="width: 100%; height: 100%; object-fit: cover; transition: transform 0.3s ease;" 
                             onmouseover="this.style.transform='scale(1.1)'" 
                             onmouseout="this.style.transform='scale(1)'">
                    </div>
                    <div class="card-content">
                        <h3>${data.nombre}</h3>
                        <p>${data.descripcion}</p>
                        <span class="price" style="display:block; margin-bottom:15px;">$${data.precio}</span>
                        <button class="btn btn-secondary btn-reservar-servicio" style="width: 100%; cursor: pointer;" data-nombre="${data.nombre}">
                            Reservar este servicio
                        </button>
                    </div>
                </div>
            `;
        });
    }, (error) => {
        console.error("Error cargando servicios:", error);
    });
}

// ==========================================
// 2. LÓGICA DEL BOTÓN "RESERVAR ESTE SERVICIO"
// ==========================================
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('btn-reservar-servicio')) {
        const nombreDelServicio = e.target.getAttribute('data-nombre');
        const inputServicio = document.getElementById('servicio');
        
        if(inputServicio) {
            inputServicio.value = nombreDelServicio;
        }
        
        const seccionReservas = document.getElementById('reservas');
        if(seccionReservas) {
            seccionReservas.scrollIntoView({ behavior: 'smooth' });
            setTimeout(() => {
                if(inputServicio) {
                    inputServicio.focus();
                    inputServicio.style.backgroundColor = 'rgba(212, 175, 55, 0.2)';
                    setTimeout(() => inputServicio.style.backgroundColor = '', 800);
                }
            }, 500);
        }
    }
});

// ==========================================
// 3. ENVIAR RESERVA A FIRESTORE (¡AQUÍ ESTABA EL DETALLE!)
// ==========================================
const bookingForm = document.getElementById('formulario-reserva') || document.getElementById('booking-form');

if (bookingForm) {
    bookingForm.addEventListener('submit', async (e) => {
        e.preventDefault(); // Evita que la página se recargue

        // Capturar los valores de los inputs del formulario
        const nombre = document.getElementById('nombre')?.value || 'Sin nombre';
        const telefono = document.getElementById('telefono')?.value || '';
        const servicio = document.getElementById('servicio')?.value || 'General';
        const fecha = document.getElementById('fecha')?.value || '';
        const hora = document.getElementById('hora')?.value || '';
        const barbero = document.getElementById('barbero')?.value || 'Sin preferencia';

        try {
            // Guardar en la colección "reservas" de Firestore
            await addDoc(collection(db, "reservas"), {
                nombre: nombre,
                telefono: telefono,
                servicio: servicio,
                barbero: barbero,
                fecha: fecha,
                hora: hora,
                estado: 'pendiente', // Estado inicial para que aparezca en el admin
                createdAt: new Date()
            });

            alert('¡Reserva enviada con éxito! Te esperamos.');
            bookingForm.reset(); // Limpiar el formulario
        } catch (error) {
            console.error("Error al guardar la reserva:", error);
            alert('Hubo un error al enviar la reserva. Revisa la consola (F12).');
        }
    });
}

// ==========================================
// 4. CARGAR BARBEROS
// ==========================================
if(contenedorBarberos) {
    onSnapshot(collection(db, "barberos"), (snapshot) => {
        contenedorBarberos.innerHTML = '';
        snapshot.forEach((doc) => {
            const data = doc.data();
            contenedorBarberos.innerHTML += `
                <div class="card reveal active text-center">
                    <div style="width: 100%; height: 300px; overflow: hidden;">
                        <img src="${data.imagenUrl}" alt="${data.nombre}" 
                             style="width: 100%; height: 100%; object-fit: cover; transition: transform 0.3s ease;"
                             onmouseover="this.style.transform='scale(1.05)'" 
                             onmouseout="this.style.transform='scale(1)'">
                    </div>
                    <div class="card-content">
                        <h3>${data.nombre}</h3>
                        <p style="color: var(--primary-color); font-weight: 600; margin-bottom: 10px;">${data.especialidad}</p>
                        <p>${data.descripcion}</p>
                    </div>
                </div>
            `;
        });
    });
}

// ==========================================
// 5. CARGAR PROMOCIONES
// ==========================================
if(contenedorPromociones) {
    onSnapshot(collection(db, "promociones"), (snapshot) => {
        contenedorPromociones.innerHTML = '';
        snapshot.forEach((doc) => {
            const data = doc.data();
            contenedorPromociones.innerHTML += `
                <div class="promo-card">
                    <div class="promo-info">
                        <h3>${data.titulo}</h3>
                        <p>${data.descripcion}</p>
                    </div>
                    <div class="promo-price">
                        <span>$${data.precio || ''}</span>
                    </div>
                </div>
            `;
        });
    });
}