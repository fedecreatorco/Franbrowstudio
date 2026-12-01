// Configuración pública del sitio. Cambia aquí, no en el resto del código.
export const CONFIG = {
  // Enlace de reservas de Square visto en la bio de Instagram de @franbrowstudio (28 sep 2026). CONFIRMAR con el estudio.
  BOOKING_URL: "https://book.squareup.com/appointments/4r8aoz3dfoev1y/location/LAH915QJRATFW/services",
  // Beneficio VIP (Paso 9 del flujo): encendido SIN precio. CONFIRMAR con el estudio que la consulta de cortesía existe, sus condiciones y vigencia.
  OFFER_ENABLED: true,
  // Valor de referencia tachado. null = no se muestra precio (no se publica hasta que el estudio lo confirme).
  OFFER_VALUE: null,
  STUDIO_LOCATION: "Downtown Norcross, GA",
  PRIVACY_URL: "/privacy.html",
  CONSENT_VERSION: "2026-12-01",
  // Origen por defecto; se puede sobrescribir con ?src=nombre-del-evento en el QR.
  DEFAULT_SOURCE: "qr_stand",
};
