# Vaquita viajera

Página para ahorrar en grupo y prestar dinero entre conocidos. Cada viaje tiene una meta y una "vaquita" donde los participantes van registrando sus aportes. Entre las personas que comparten viajes también se pueden pedir y ofrecer préstamos en cuotas.

Proyecto final de Técnicas de Programación Frontend, hecho en Angular 22.

## Integrantes

- Vanessa Toro Sepulveda
- Nicolás Agudelo Grajales

## Cómo ejecutarlo

Se necesita Node.js 20 o superior y Angular CLI (`npm install -g @angular/cli`).

```bash
git clone https://github.com/vanetoro08/Proyecto-frontend.git
cd Proyecto-frontend
npm install
ng serve
```

La página queda en http://localhost:4200. Para generar la versión de producción:

```bash
ng build
```

El resultado queda en `dist/proyecto-final`.

La página usa Firebase (Authentication y Firestore). La configuración ya está en `src/app/auth/firebase.ts`. Las reglas de seguridad de la base de datos están en `firestore.rules` y se publican desde la consola de Firebase, en Firestore Database, pestaña Reglas.

## Mockup

El mockup original con el que se compara la página está en la carpeta `docs/`.

## Requisitos implementados

### Cuatro menús con rutas propias

El menú privado tiene Viajes (`/app/viajes`), Préstamos (`/app/prestamos`), Resumen (`/app/resumen`) y Mi perfil (`/app/perfil`). Cada opción es un componente cargado con lazy loading en `src/app/privado.routes.ts`. La opción de la página actual se resalta con `routerLinkActive` en `layout/menu-privado`.

El menú público (`layout/menu-publico`) lleva al inicio, a Iniciar sesión (`/login`) y a Registrarme (`/registro`), y en celular se abre con un botón de hamburguesa. El pie de página es el componente `layout/pie`. Cualquier dirección que no exista muestra la página 404 (`no-encontrada`, ruta `**` en `app.routes.ts`).

### Formulario de registro

Ruta `/registro`, componente `auth/registro`. Es un formulario reactivo que valida campos obligatorios, formato de correo, longitud mínima del nombre y de la contraseña, y que las dos contraseñas coincidan (validador de grupo `contrasenasIguales` en `auth/validadores.ts`). Cada campo muestra su propio mensaje de error. El usuario se crea en Firebase Authentication y su perfil se guarda en Firestore desde el servicio `auth/sesion.ts`. Antes de entrar hay que verificar el correo.

### Formulario de inicio de sesión

Ruta `/login`, componente `auth/login`. Valida el correo y la contraseña contra Firebase y muestra un mensaje si no coinciden (`auth/mensajes.ts`). La sesión se mantiene mientras la pestaña está abierta y se cierra sola después de 30 minutos sin actividad (`auth/inactividad.ts`). Toda la parte privada está protegida por el guard `auth/sesion-guard.ts`. Se puede cerrar sesión desde la barra superior o desde Mi perfil.

### Cookies

El servicio `compartido/cookies.ts` guarda, lee y borra cookies con `document.cookie`. Al entrar a la parte privada aparece un aviso de cookies (`compartido/aviso-cookies`). La decisión se guarda en una cookie desde el servicio `compartido/consentimiento.ts`.

Si la persona acepta todas, la página recuerda por un día el último sitio donde buscó lugares, así no se le vuelve a pedir la ubicación (`lugares/ubicacion-recordada.ts`). En Mi perfil se ve qué cookies hay guardadas, y hay botones para olvidar la ubicación o borrar todas las cookies.

### Geolocalización

El servicio `lugares/geolocalizacion.ts` usa `navigator.geolocation`. En Viajes (`lugares/lugares-cercanos`) se muestran los seis lugares más cercanos, con la distancia de cada uno, y un mapa hecho con Leaflet (`lugares/mapa-lugares`). Si la persona niega el permiso o la ubicación falla, la página muestra un mensaje según el error y deja buscar otra ciudad a mano.

### Diseño responsive

Todas las páginas se adaptan a celular, tableta y computador con media queries y CSS anidado. En celular, el menú público se abre con un botón de hamburguesa y el menú privado pasa a una barra fija abajo.

### Drag and drop

En Viajes, las tarjetas de los lugares cercanos se arrastran a Mi lista (`lugares/mi-lista`). Dentro de la lista se pueden reordenar, y se borran arrastrándolas a la papelera. Usa SortableJS a través de la directiva `compartido/lista-arrastrable.ts`. Mientras se arrastra, el hueco donde va a caer la tarjeta se ve transparente y la tarjeta elegida se levanta con una sombra. En celular, cada tarjeta tiene además un botón "Agregar a mi lista". La lista se guarda en `localStorage`.

### Buenas prácticas

- La lógica y el acceso a datos están en servicios (`datos-viajes.ts`, `datos-prestamos.ts`, `datos-lugares.ts`, `sesion.ts`, `cookies.ts`). Los componentes solo muestran los datos.
- Todo está tipado con interfaces (`compartido/modelos.ts`) y no se usa `any`.
- Los componentes son pequeños y reutilizables, por ejemplo `tarjeta-viaje`, `barra-alcancia`, `tiquete-invitacion` y `tarjeta-lugar`.
- Las rutas privadas usan lazy loading.
- Los colores y las fuentes son variables CSS en `src/styles.css`, y las piezas que se repiten son clases globales.
- El HTML es semántico y accesible: `label` en cada campo, `alt` en las imágenes, y `aria-label` y `aria-describedby` en los botones de solo ícono y en los mensajes de error.
- No hay `console.log` ni código sin usar.

## Otras funcionalidades

- Conversor de monedas en Nuevo viaje (`conversor`), con la API de Frankfurter.
- Invitaciones a viajes por correo, que la persona invitada acepta o rechaza en Viajes.
- Resumen de los viajes y préstamos de la persona (`resumen`).