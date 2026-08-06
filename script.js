document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("testDriveForm");
  const btnGeo = document.getElementById("btnGeo");
  const geoOutput = document.getElementById("geoOutput");

  // --- 1. LOCALSTORAGE: Guardar y Restaurar Borrador ---
  const fields = ["nombre", "correo", "telefono", "modelo", "fecha"];

  // Cargar datos previos si existen
  fields.forEach(fieldId => {
    const savedValue = localStorage.getItem(`draft_${fieldId}`);
    if (savedValue) {
      document.getElementById(fieldId).value = savedValue;
    }
  });

  // Escuchar cambios para guardar en tiempo real
  form.addEventListener("input", (e) => {
    if (fields.includes(e.target.id)) {
      localStorage.setItem(`draft_${e.target.id}`, e.target.value);
    }
  });

  // --- 2. GEOLOCALIZACIÓN: Captura de Coordenadas ---
  btnGeo.addEventListener("click", () => {
    if (!navigator.geolocation) {
      geoOutput.textContent = "Tu navegador no soporta geolocalización.";
      return;
    }

    geoOutput.textContent = "Obteniendo coordenadas...";

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude.toFixed(5);
        const lon = position.coords.longitude.toFixed(5);

        // Guardar en inputs ocultos para el backend
        document.getElementById("latitud").value = lat;
        document.getElementById("longitud").value = lon;

        geoOutput.textContent = `📍 Ubicación confirmada: Lat ${lat}, Lon ${lon}`;
        geoOutput.style.color = "#3fb950"; // Color verde éxito
      },
      (error) => {
        geoOutput.textContent = "No se pudo obtener la ubicación. Permiso denegado.";
        geoOutput.style.color = "#f85149"; // Color rojo error
      }
    );
  });

  // Limpiar borrador al enviar
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    alert("¡Reserva enviada exitosamente!");
    localStorage.clear();
    form.reset();
  });
});