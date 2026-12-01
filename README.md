# The Royal Beauty Experience · Fran Brows Studio

Funnel móvil y bilingüe (ES/EN) para captar leads en el stand del estudio: QR → registro → cuestionario de cejas y/o labios → Beauty Match orientativo → reserva.

Sitio estático (HTML, CSS y JS sin compilar) + una función de Vercel (`api/lead.js`) que reenvía cada lead a Google Sheets o al CRM.

## Probar en local
```bash
node dev-server.mjs          # http://localhost:5173 · sin webhook, los leads salen en la consola
npm test                     # pruebas del motor de recomendación
```

## Estructura
| Archivo | Qué hace |
|---|---|
| `src/engine.js` | Motor del Beauty Match: función pura, con pruebas en `tests/` |
| `src/i18n.js` | Todos los textos en español e inglés |
| `src/config.js` | Enlace de reservas, beneficio VIP (apagado), versión del consentimiento |
| `src/app.js` | Pantallas, navegación, validación, guardado temporal y analítica sin datos personales |
| `api/lead.js` | Recibe el lead, valida el consentimiento y lo reenvía a `LEADS_WEBHOOK_URL` |
| `integrations/google-sheets-apps-script.gs` | Script para guardar los leads en una Google Sheet |
| `privacy.html` | Política de privacidad · BORRADOR, la debe aprobar el estudio |

## Variables de entorno (Vercel → Settings → Environment Variables)
| Variable | Valor |
|---|---|
| `LEADS_WEBHOOK_URL` | URL `/exec` del Apps Script (o webhook del CRM, Zapier o Make) |
| `LEADS_WEBHOOK_SECRET` | La misma clave que pusiste como `SECRET` en el Apps Script |

Sin `LEADS_WEBHOOK_URL` el sitio funciona, pero los leads solo quedan en los logs de Vercel.

## QR por evento
Agrega `?src=nombre-del-evento` a la URL del QR. Queda guardado en la columna `eventSource`.

## Despliegue
1. Sube esta carpeta a un repositorio de GitHub.
2. En Vercel: Add New → Project → importa el repositorio. Framework: **Other**. Sin comando de build.
3. Agrega las variables de entorno y vuelve a desplegar.
4. Dominio: Vercel → Settings → Domains → `theroyalconsultation.franbrowstudio.com`. En el DNS del dominio (Hostinger) crea un registro **CNAME** `theroyalconsultation` → `cname.vercel-dns.com`.

## Antes de publicar (lo debe entregar el estudio)
- Confirmar el enlace de reservas de `src/config.js` (sale de la bio de Instagram).
- Confirmar si la consulta VIP es gratuita, su valor y vigencia (hoy se muestra sin precio; el valor tachado se activa con `OFFER_VALUE`).
- Aprobar la política de privacidad y agregar el correo o teléfono oficial.
- Fotos reales cicatrizadas por técnica: hoy hay fotos stock de Unsplash en `assets/img/` (ver `CREDITOS.md`); se reemplazan con el mismo nombre de archivo.
- Revisión de la matriz de recomendación por parte de la especialista.
