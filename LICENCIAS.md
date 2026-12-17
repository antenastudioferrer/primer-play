# Licencias de Primer Play

Hay dos tipos de licencia y se distinguen por cómo empieza el código:

| Empieza con | Para quién | Vence |
|---|---|---|
| `PP-` | Clientes de Antena Studio (una por cliente) | Nunca. Pago único |
| `CAM-` u otro prefijo | Instituciones. Cada escuela tiene su prefijo (CAM = Colegio de Audio México) | En la fecha del grupo, al cerrar el ciclo |
| `AL-` | Códigos viejos | Nunca. Funcionan sin internet, como siempre |

Cada licencia es para **una persona**: queda amarrada al correo con que se activa y funciona en **2 equipos a la vez** (por ejemplo, celular y computadora). Si la misma persona la abre en un tercer equipo, se cierra el que lleva más tiempo sin usarse. Si alguien más intenta usar el código con otro correo, la app no lo deja.

La app revisa la licencia cada vez que se abre con internet. Sin conexión aguanta 15 días; después pide conectarse.

## Instalación (una sola vez, ~10 minutos)

1. Entra a [supabase.com](https://supabase.com) con tu cuenta de Google o GitHub y crea un proyecto nuevo (plan gratuito). Nombre: `primer-play`. Región: la más cercana (por ejemplo, `East US`).
2. En el proyecto, abre **SQL Editor → New query**, pega todo el archivo `supabase/licencias.sql` y toca **Run**.
3. Ve a **Authentication → Users → Add user → Create new user**. Pon `ferrer@antenastudio.com`, una contraseña tuya y marca **Auto Confirm User**.
4. Ve a **Authentication → Sign In / Providers** y apaga **Allow new users to sign up**. Así nadie más puede crear cuenta.
5. Ve a **Project Settings → API**. Copia el **Project URL** y la **anon public key**, y pégalas en `licencias-config.js`. Nunca pegues ahí la `service_role`.
6. Sube los cambios. El panel queda en `https://antenastudioferrer.github.io/primer-play/admin.html`.

## Uso diario

**Un cliente del estudio:** pestaña roja *Clientes Antena Studio* → escribe su nombre → *Crear licencia* → *Enviar por WhatsApp*. El enlace ya trae el código puesto.

**Una escuela:** pestaña azul *Instituciones* → nombre, prefijo, ciclo, fecha de vencimiento y número de códigos → *Crear grupo y códigos* → *Descargar lista para la escuela* (un CSV con cada código y su enlace, para que la escuela los reparta).

**Para cobrar:** dentro del grupo, *Reporte de activados* da la lista de alumnos que sí activaron y el total. Los códigos sin usar no se cobran.

**Si algo sale mal:**
- *Suspender*: bloquea la app de esa persona la próxima vez que se conecte. *Reactivar* la regresa.
- *Liberar*: borra a quien la usa y deja el código libre para dárselo a otra persona (por ejemplo, un alumno que se dio de baja).
- *Cambiar vencimiento*: alarga o acorta el ciclo de todo el grupo.
- Si alguien cambia de equipo más de 5 veces, la app lo frena y te pide revisar. *Liberar* lo resuelve.

Para la siguiente generación de la misma escuela, crea un grupo nuevo con el mismo prefijo y otro ciclo.
