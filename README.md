# 🏋️ Gym Frontend

Frontend desarrollado en **Vue 3 + Vite** para el sistema de gestión y generación de planes de entrenamiento personalizados.

La aplicación consume una **API REST** desarrollada en Django, permitiendo a los usuarios autenticarse, consultar ejercicios y gestionar la información del gimnasio mediante una interfaz web moderna.

## Tecnologías

* Vue 3
* Vite
* Vue Router
* Axios
* CSS

## Arquitectura

El proyecto está organizado por responsabilidades para facilitar el mantenimiento y la escalabilidad:

* **Views:** pantallas principales de la aplicación.
* **Components:** componentes reutilizables de la interfaz.
* **Services:** comunicación con la API REST mediante Axios.
* **Router:** administración de la navegación entre vistas.
* **Assets:** recursos estáticos (imágenes y estilos).

---

## Puesta en marcha

> Antes de iniciar, asegúrese de tener **Node.js** instalado y el backend en ejecución.

### 1. Instalar dependencias

```bash
npm install
```

### 2. Configurar variables de entorno

```bash
cp .env.example .env
```

Si el backend no se encuentra en `http://localhost:8000`, modifique la variable:

```env
VITE_API_BASE_URL=http://localhost:8000
```

### 3. Ejecutar la aplicación

```bash
npm run dev
```

La aplicación estará disponible en:

```text
http://localhost:5173
```

---

## Endpoints consumidos

| Método | Endpoint                                |
| :----: | --------------------------------------- |
|   GET  | `/gym_app/machines/`                    |
|  POST  | `/gym_app/create_machine/`              |
|   GET  | `/gym_app/exercises/`                   |
|   GET  | `/gym_app/exercises_by_machine/<name>/` |
|  POST  | `/gym_app/create_exercise/`             |
|  POST  | `/gym_app/login/`                       |
|  POST  | `/gym_app/register/`                    |

---

## Requisitos del Backend

Para ejecutar el frontend correctamente en un entorno local, el backend debe:

* Tener configurado **CORS** para permitir solicitudes desde el servidor de desarrollo de Vite.
* Exponer los endpoints de autenticación (`login` y `register`).
* Permitir autenticación mediante **Token Authentication** para las operaciones protegidas.
* Estar ejecutándose en la URL configurada en `VITE_API_BASE_URL`.

---

## Estructura del proyecto

```text
src/
├── assets/          # Recursos estáticos
├── components/      # Componentes reutilizables
├── router/          # Configuración de rutas
├── services/        # Comunicación con la API
├── views/           # Pantallas de la aplicación
├── App.vue
└── main.js
```
