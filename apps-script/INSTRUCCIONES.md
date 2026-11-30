# Panel de Avisos de Cambio en vivo (Apps Script)

El panel lee la copia mejorada (PL-QA-002.01 ... PROPUESTA) cada vez que alguien lo abre, y otra vez cada 10 minutos o al presionar "Actualizar". Solo pueden abrirlo personas con cuenta @ibbeta.cl.

## Pasos (una sola vez, unos 5 minutos)

1. Abre la copia mejorada en Google Sheets y ve a **Extensiones > Apps Script**.
2. En `Código.gs`, borra lo que haya y pega el contenido de **Code.gs**.
3. Presiona **+** junto a "Archivos" > **HTML** y nómbralo exactamente `Index` (sin .html). Pega el contenido de **Index.html**.
4. Guarda (ícono de disquete).
5. **Implementar > Nueva implementación** > ícono de engranaje > **Aplicación web**.
   - Descripción: Panel Avisos de Cambio
   - Ejecutar como: **Yo**
   - Quién tiene acceso: **Cualquier usuario de IBBeta** (ibbeta.cl)
6. **Implementar**. Autoriza el acceso cuando Google lo pida.
7. Copia la **URL de la aplicación web** (termina en `/exec`) y pásamela. Con ella actualizo la tarjeta del portal.

## Qué ve cada persona

- Todos (cuenta @ibbeta.cl): panel completo y botón **Informe mensual** (vista ejecutiva para gerencia, imprimible o guardable en PDF).
- Solo las cuentas de `ADMINS` (en Code.gs): correos de seguimiento, "Cómo se mantiene al día" y "Lo que se mejoró".

## Si después cambias el código

Para mantener la misma URL, usa **Implementar > Gestionar implementaciones > editar (lápiz) > Versión: Nueva versión > Implementar**. Si eliges "Nueva implementación", la URL cambia.
