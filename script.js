document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("testDriveForm");
  const correoInput = document.getElementById("correo");
  const emailError = document.getElementById("emailError");
  const fechaInput = document.getElementById("fecha");
  const dateError = document.getElementById("dateError");
  const btnGeo = document.getElementById("btnGeo");
  const geoOutput = document.getElementById("geoOutput");
  const nombreInput = document.getElementById("nombre");
  const telefonoInput = document.getElementById("telefono");

  // --- BURBUJA FLOTANTE DE ERROR ---
  const bubble = document.createElement("div");
  bubble.className = "error-bubble";
  document.body.appendChild(bubble);

  let bubbleTarget = null;

  function positionBubble() {
    if (!bubbleTarget) return;
    const rect = bubbleTarget.getBoundingClientRect();
    bubble.style.top  = (rect.bottom + 10) + "px";
    const vw = window.innerWidth;
    const bw = bubble.offsetWidth || 200;
    bubble.style.left = Math.min(rect.left, vw - bw - 12) + "px";
  }

  window.addEventListener("scroll", positionBubble, { passive: true });

  function showBubble(el, msg) {
    bubbleTarget = el;
    bubble.textContent = msg;
    bubble.style.display = "block";
    positionBubble();
  }

  function hideBubble() {
    bubble.style.display = "none";
    bubbleTarget = null;
  }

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
    if (!fechaInput.value) {
      fechaInput.classList.add("input-invalid");
      showBubble(fechaInput, "La fecha y hora son obligatorias.");
      return false;
    }
    const selectedDate = new Date(fechaInput.value);
    if (selectedDate < new Date()) {
      fechaInput.classList.add("input-invalid");
      showBubble(fechaInput, "No se pueden seleccionar fechas pasadas.");
      return false;
    }
    fechaInput.classList.remove("input-invalid");
    hideBubble();
    return true;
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
      showBubble(correoInput, "El correo es obligatorio y debe incluir '@'.");
      return false;
    }
    correoInput.classList.remove("input-invalid");
    hideBubble();
    return true;
  }

  correoInput.addEventListener("input", validateEmail);
  correoInput.addEventListener("blur", hideBubble);

  // --- VALIDACIÓN DE NOMBRE ---
  function validateNombre() {
    const val = nombreInput.value.trim();
    const isEmpty = val === "";
    const isTooShort = val.length > 0 && val.length < 3;
    const hasInvalidChars = val.length >= 3 && !/^[a-zA-ZáéíóúÁÉÍÓÚüÜñÑ\s]+$/.test(val);

    const isValid = !isEmpty && !isTooShort && !hasInvalidChars;
    nombreInput.classList.toggle("input-invalid", !isValid);

    if (isEmpty)         { showBubble(nombreInput, "El nombre es obligatorio."); }
    else if (isTooShort) { showBubble(nombreInput, "El nombre debe tener al menos 3 caracteres."); }
    else if (hasInvalidChars) { showBubble(nombreInput, "El nombre solo puede contener letras y espacios."); }
    else                 { hideBubble(); }

    return isValid;
  }

  nombreInput.addEventListener("input", validateNombre);
  nombreInput.addEventListener("blur", hideBubble);

  // --- VALIDACIÓN DE TELÉFONO ---
  function validateTelefono() {
    const raw = telefonoInput.value.trim();
    const normalized = raw.replace(/\s/g, "");
    const isEmpty = normalized === "";
    let hasInvalidFormat = false;
    let hasWrongLength = false;

    if (!isEmpty) {
      if (normalized.startsWith("+57")) {
        const afterPrefix = normalized.slice(3);
        hasInvalidFormat = !/^\d+$/.test(afterPrefix);
        if (!hasInvalidFormat) hasWrongLength = afterPrefix.length !== 10;
      } else {
        hasInvalidFormat = !/^\d+$/.test(normalized);
        if (!hasInvalidFormat) hasWrongLength = normalized.length !== 10;
      }
    }

    const isValid = !isEmpty && !hasInvalidFormat && !hasWrongLength;
    telefonoInput.classList.toggle("input-invalid", !isValid);

    if (isEmpty)              { showBubble(telefonoInput, "El teléfono es obligatorio."); }
    else if (hasInvalidFormat){ showBubble(telefonoInput, "Formato inválido. Use +57 300 000 0000."); }
    else if (hasWrongLength)  { showBubble(telefonoInput, "El teléfono debe tener 10 dígitos."); }
    else                      { hideBubble(); }

    return isValid;
  }

  telefonoInput.addEventListener("input", validateTelefono);
  telefonoInput.addEventListener("blur", hideBubble);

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

  function focusField(el) {
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.focus();
  }

  // --- SUBMIT FINAL ---
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    // Valida en orden del formulario — se detiene en el primer error
    if (!validateNombre()) { focusField(nombreInput); return; }
    if (!validateEmail())  { focusField(correoInput); return; }
    if (!validateTelefono()) { focusField(telefonoInput); return; }

    const modeloSel = document.getElementById("modelo");
    if (!modeloSel.value) {
      modeloSel.classList.add("input-invalid");
      showBubble(modeloSel, "Seleccione un modelo para continuar.");
      focusField(modeloSel);
      return;
    }
    modeloSel.classList.remove("input-invalid");

    const pilotoSel = document.getElementById("piloto");
    if (!pilotoSel.value) {
      pilotoSel.classList.add("input-invalid");
      showBubble(pilotoSel, "Seleccione un instructor para continuar.");
      focusField(pilotoSel);
      return;
    }
    pilotoSel.classList.remove("input-invalid");

    if (!validateDate()) { focusField(fechaInput); return; }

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