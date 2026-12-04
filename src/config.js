// Configuración pública del sitio. Cambia aquí, no en el resto del código.
export const CONFIG = {
  // Enlace de reservas de Square visto en la bio de Instagram de @franbrowstudio (28 sep 2026). CONFIRMAR con el estudio.
  // Reserva directa de la consulta gratuita (servicio específico en Square).
  BOOKING_URL: "https://book.squareup.com/appointments/4r8aoz3dfoev1y/location/LAH915QJRATFW/services/6I4XSBTAF324X4BAMODPO2DV",
  // Beneficio VIP (Paso 9 del flujo): encendido SIN precio. CONFIRMAR con el estudio que la consulta de cortesía existe, sus condiciones y vigencia.
  // Reserva directa del tratamiento (sin consulta) cuando la persona no tiene trabajo previo y está lista ya.
  // IDs de servicio sacados del Square del estudio. null = sin servicio confirmado → se ofrece la consulta.
  DIRECT_BOOKING_INTENTS: ["ready_now"],
  SERVICE_BOOKING: {
    soft_powder_brows: "BZQY2CNMW6KSNR3X5CK3O52K",  // Ombre Brows or Soft Powder Brows (Initial Session) $550
    powder_brows: "BZQY2CNMW6KSNR3X5CK3O52K",       // ídem
    nano_combo_brows: "WMDGEZANJNS3AFHPOQQC3GWN",   // Nano Combo Brows (confirmado por el estudio)
    microblading_brows: "7BJIVUTDCQ4MXZ7T55JUKIFU", // Microblading (Initial Session) $550
    nano_brows: "F5DK3WGM6X2TD7KG7OZQO653",         // Nano Brows (confirmado por el estudio)
    natural_lip_blush: "3MWK22NG4LZ2JOFUFOI47FSX",  // Velvet Lip Glow / Lip Blush (Initial Session) $600
    velvet_lip_glow: "3MWK22NG4LZ2JOFUFOI47FSX",    // ídem
    luminous_lips: "4RLPEGUHMZZ23ECXRAPB6FDN",      // Luminous Lips / Lip Neutralization $600
    lip_revitalization: "GBZODDNYSTPXPXRMEI6B56M4", // Lip Revitalization (confirmado por el estudio)
  },
  // Crown Brows: experiencia de cejas más personalizada ($750 en Square). Se ofrece como opción premium en el resultado de cejas.
  CROWN_BROWS: { id: "M6HDF47V65K5TGACYFZQ225G", price: "$750" },
  // Foto única para todas las tarjetas de resultado (pedido del estudio). null = foto propia de cada técnica (r-*.jpg).
  MATCH_PHOTO: null,
  OFFER_ENABLED: true,
  // Valor de referencia tachado. null = no se muestra precio (no se publica hasta que el estudio lo confirme).
  OFFER_VALUE: null,
  // Rangos de inversión que dio la dueña (dic 2026). Se muestran en el resultado de cada zona.
  PRICES: { brows: "$550 – $800", lips: "$600 – $800" },
  STUDIO_LOCATION: "Downtown Norcross, GA",
  PRIVACY_URL: "/privacy.html",
  CONSENT_VERSION: "2026-12-01",
  // Origen por defecto; se puede sobrescribir con ?src=nombre-del-evento en el QR.
  DEFAULT_SOURCE: "qr_stand",
};
