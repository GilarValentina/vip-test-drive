document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("testDriveForm");
  const correoInput = document.getElementById("correo");
  const emailError = document.getElementById("emailError");
  const fechaInput = document.getElementById("fecha");
  const dateError = document.getElementById("dateError");
  const btnGeo = document.getElementById("btnGeo");
  const geoOutput = document.getElementById("geoOutput");

  // Coordenadas fijas del Autódromo de Tocancipá
  const TOCANCIPA_LAT = 4.9654;
  const TOCANCIPA_LON = -73.9525;

  // --- RESTRICCIÓN DE FECHAS (Solo hoy o fechas futuras) ---
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  
  const currentDateTime = `${year}-${month}-${day}T${hours}:${minutes}`;
  fechaInput.min = currentDateTime;

  function validateDate() {
    if (!fechaInput.value) return false;
    const selectedDate = new Date(fechaInput.value);
    const currentDate = new Date();

    if (selectedDate < currentDate) {
      fechaInput.classList.add("input-invalid");
      dateError.style.display = "block";
      return false;
    } else {
      fechaInput.classList.remove("input-invalid");
      dateError.style.display = "none";
      return true;
    }
  }

  fechaInput.addEventListener("change", validateDate);

  // --- LOCALSTORAGE: Persistencia en tiempo real ---
  const fields = ["nombre", "correo", "telefono", "modelo", "piloto", "autodromo", "fecha"];

  fields.forEach(id => {
    const saved = localStorage.getItem(`draft_${id}`);
    if (saved) {
      const element = document.getElementById(id);
      if (element) element.value = saved;
    }
  });

  form.addEventListener("input", (e) => {
    if (fields.includes(e.target.id)) {
      localStorage.setItem(`draft_${e.target.id}`, e.target.value);
    }
  });

  // --- VALIDACIÓN DE CORREO CON '@' ---
  function validateEmail() {
    const val = correoInput.value.trim();
    if (!val || !val.includes("@")) {
      correoInput.classList.add("input-invalid");
      emailError.style.display = "block";
      return false;
    } else {
      correoInput.classList.remove("input-invalid");
      emailError.style.display = "none";
      return true;
    }
  }

  correoInput.addEventListener("input", validateEmail);

  // --- GEOLOCALIZACIÓN: Ubicación Actual + Distancia a Tocancipá ---
  btnGeo.addEventListener("click", () => {
    if (!navigator.geolocation) {
      geoOutput.textContent = "Geolocalización no soportada en su navegador.";
      return;
    }

    geoOutput.textContent = "Obteniendo coordenadas de su dispositivo...";

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const userLat = pos.coords.latitude;
        const userLon = pos.coords.longitude;

        document.getElementById("latitud").value = userLat.toFixed(5);
        document.getElementById("longitud").value = userLon.toFixed(5);

        // Cálculo de distancia en KM con la fórmula de Haversine
        const distance = calculateHaversineDistance(userLat, userLon, TOCANCIPA_LAT, TOCANCIPA_LON);

        geoOutput.innerHTML = `
          📌 <strong>Ubicación actual confirmada:</strong> Lat ${userLat.toFixed(5)}, Lon ${userLon.toFixed(5)}<br>
          🏁 <strong>Pista asignada:</strong> Autódromo de Tocancipá (~${distance} km de distancia)
        `;
        geoOutput.style.color = "#3fb950";
      },
      () => {
        geoOutput.innerHTML = `
          📌 <strong>Ubicación actual:</strong> No se pudo acceder a las coordenadas.<br>
          🏁 <strong>Pista asignada:</strong> Autódromo de Tocancipá
        `;
        geoOutput.style.color = "#ffcc00";
      }
    );
  });

  function calculateHaversineDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Radio de la Tierra en km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return (R * c).toFixed(1);
  }

  // --- SUBMIT FINAL ---
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const isEmailValid = validateEmail();
  const isDateValid = validateDate();

  if (!form.checkValidity() || !isEmailValid || !isDateValid) {
    alert("Por favor completa todos los campos obligatorios correctamente.");
    return;
  }

  const datos = {
    nombre: document.getElementById("nombre").value,
    correo: document.getElementById("correo").value,
    telefono: document.getElementById("telefono").value,
    modelo: document.getElementById("modelo").value,
    piloto: document.getElementById("piloto").value,
    autodromo: document.getElementById("autodromo").value,
    fecha: document.getElementById("fecha").value,
    latitud: document.getElementById("latitud").value || null,
    longitud: document.getElementById("longitud").value || null
  };

  try {
    const respuesta = await fetch("/reservas", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(datos)
    });

    const resultado = await respuesta.json();

    if (!respuesta.ok) {
      throw new Error(resultado.error || "No se pudo guardar la reserva.");
    }

    alert("¡Reserva guardada correctamente!");

    fields.forEach((id) => {
      localStorage.removeItem(`draft_${id}`);
    });

    form.reset();
  } catch (error) {
    console.error(error);
    alert("Hubo un error al guardar la reserva.");
  }
});

});