# Pulso · Panel de Gimnasio (Frontend)

Frontend en **Vue 3 + Vite** para los casos de uso `REGISTRAR MÁQUINAS` y
`AGREGAR EJERCICIO` (RF_1), construido sobre el diseño de los mocks
proporcionados.

## Puesta en marcha

```bash
npm install
cp .env.example .env   # y ajusta VITE_API_BASE_URL si tu backend no corre en localhost:8000
npm run dev
```

Por defecto espera el backend Django en `http://localhost:8000`.

### ⚠️ Requisitos en el backend para que funcione en local

1. **CORS**: el proyecto Django no tiene `django-cors-headers` instalado y
   `ALLOWED_HOSTS = []`. Sin esto, el navegador bloqueará las peticiones desde
   Vite (`http://localhost:5173`). Hay que instalar `django-cors-headers`,
   agregarlo a `INSTALLED_APPS`/`MIDDLEWARE` y declarar el origen del
   frontend en `CORS_ALLOWED_ORIGINS`.
2. **Autenticación**: `create_machine/` y `create_exercise/` usan
   `IsAdminUser`, así que las peticiones de escritura necesitan un usuario
   admin autenticado. El proyecto ahora incluye un flujo de **login/registro**
   (`/login`, `/register`) que llama a `POST /gym_app/login/` y
   `POST /gym_app/register/`. Tras un login exitoso, el token se guarda en
   `localStorage` y `src/services/httpClient.js` lo agrega automáticamente
   como header `Authorization: Token <valor>` en cada request. Si tu backend
   aún no expone esos endpoints de auth, necesitas implementarlos primero.

## Estructura

Restructurado siguiendo la misma arquitectura por capas usada en el proyecto
`Example` (login/registro):

```
src/
  domain/         formas de datos (auth_credentials.js)
  services/       axios + repositorios por recurso
                    httpClient.js              cliente axios + interceptores
                    machines_repository.js
                    exercises_repository.js
                    auth_repository.js
  store/          estado global con Pinia
                    auth_store.js               token, login, registro, logout
  router/         vue-router
                    index.js                    rutas + guard de autenticación
  views/          pantallas enrutadas
                    LoginView.vue
                    RegisterView.vue
                    DashboardView.vue           (antes era todo App.vue)
  components/     UI (modales, tarjetas, sidebar, dropzone, toasts)
  utils/          validadores (reflejan las reglas del serializer) y toasts
  assets/         CSS global (main.css, form-controls.css)
  App.vue         shell mínimo: solo <router-view />
```

**Nota sobre el lenguaje:** a diferencia de `Example` (TypeScript), este
proyecto se mantiene en JavaScript para no romper el resto del código
existente. Los tipos de `domain/auth_credentials.js` se documentan con JSDoc
en vez de interfaces. Si más adelante quieres migrar todo a TypeScript, se
puede hacer de forma incremental sin tocar esta estructura de carpetas.

## Endpoints consumidos

| Acción                          | Método | Ruta                                     |
|----------------------------------|--------|-------------------------------------------|
| Listar máquinas                  | GET    | `/gym_app/machines/`                      |
| Registrar máquina                | POST   | `/gym_app/create_machine/` `{ name }`     |
| Listar ejercicios (todos)         | GET    | `/gym_app/exercises/`                     |
| Listar ejercicios de una máquina  | GET    | `/gym_app/exercises_by_machine/<name>/`   |
| Registrar ejercicio              | POST   | `/gym_app/create_exercise/` `{ name, description, area, machine }` |
| Iniciar sesión                   | POST   | `/gym_app/login/` `{ username, password }` |
| Registrar usuario                | POST   | `/gym_app/register/` `{ email, username, password }` |

## Validaciones implementadas (según los casos de uso)

- Nombre de máquina/ejercicio: obligatorio, sin caracteres especiales
  (mismo set que valida `exercise_serializers.py`), auto-mayúsculas para el
  nombre de máquina.
- Duplicados: se valida localmente contra los datos ya cargados (feedback
  inmediato) y el servidor sigue siendo la autoridad final (400 si ya
  existe).
- Ejercicio: nombre, descripción, área muscular (única, según
  `ChoiceField` del backend) y máquina son obligatorios. Un mismo nombre de
  ejercicio se permite en máquinas distintas, pero no repetido en la misma.
- "Agregar ejercicio" queda deshabilitado en el menú **+ AGREGAR** si aún no
  hay máquinas registradas (flujo normal 2.a de ambos casos de uso).

## Diferencias conocidas frente a los mocks

El modelo `Machine` en el backend actual **solo tiene `name`** (sin área
muscular ni imagen), y `Exercise` no tiene campo de imagen. Por fidelidad
visual con los mocks, esos campos sí aparecen en los formularios (checkboxes
de área para la máquina, dropzone de imagen en ambos), pero **no se envían
al backend** porque los endpoints actuales no los aceptan; cada formulario
muestra una nota indicándolo. En cuanto se amplíen `create_machine/` y
`create_exercise/`, alcanza con añadir esos campos al `payload` en
`src/services/machines_repository.js` / `src/services/exercises_repository.js`.
