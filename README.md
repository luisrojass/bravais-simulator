# ⚛️ Simulador 3D de Redes de Bravais

Una herramienta web interactiva diseñada para estudiantes y profesionales de Física del Estado Sólido y Química. Este simulador permite visualizar, manipular y analizar en tiempo real las **14 Redes de Bravais** y los **7 Sistemas Cristalinos**, facilitando la comprensión de conceptos abstractos como la celda unitaria, el factor de empaquetamiento y la periodicidad cristalina.

---

## 🚀 Características Principales

- **Visualización de los 7 Sistemas Cristalinos:** Cúbico, Tetragonal, Ortorrómbico, Hexagonal, Trigonal, Monoclínico y Triclínico.
- **14 Redes de Bravais:** Soporte completo para centrados Primitivo (P), en el Cuerpo (I), en las Caras (F) y en las Bases (C).
- **Renderizado 3D en Tiempo Real:** Manipulación orbital (zoom, rotación) fluida gracias a la aceleración por GPU.
- **Cálculos Dinámicos:**
  - Cálculo automático del **Factor de Empaquetamiento (FE)**.
  - Detección de colisiones atómicas (FE \> 74%).
  - Conteo de átomos por celda unitaria.
- **Modo de Repetición (Red 3x3):** Visualización de la estructura macroscópica mediante instanciado de celdas, incluyendo lógica de "padding" para cerrar visualmente los bordes de la estructura.
- **Lógica Hexagonal Avanzada:** Simulación correcta del prisma hexagonal mediante la rotación de celdas rómbicas unitarias.
- **Codificación por Colores:**
  - 🔵 Vértices (Corners)
  - 🔴 Centro del Cuerpo (Body)
  - 🟢 Centro de Caras (Faces)
  - 🟡 Centro de Bases (Base)

---

## 🛠️ Stack Tecnológico

Este proyecto utiliza un stack moderno enfocado en el rendimiento y la escalabilidad:

- **Core:** [React 18](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Build Tool:** [Vite](https://vitejs.dev/)
- **Gráficos 3D:**
  - [Three.js](https://threejs.org/): Motor de renderizado.
  - [React Three Fiber (R3F)](https://docs.pmnd.rs/react-three-fiber): Integración declarativa de Three.js en React.
  - [Drei](https://github.com/pmndrs/drei): Utilidades para cámaras, controles y entorno.
- **Estilos & UI:** [Tailwind CSS](https://tailwindcss.com/) (Diseño minimalista estilo "Glassmorphism").
- **Matemáticas:** Lógica personalizada para álgebra vectorial y trigonometría esférica.

---

## Architecture (Clean Architecture)

El proyecto sigue los principios de la **Arquitectura Hexagonal (Ports and Adapters)** aplicada al Frontend, desacoplando la lógica matemática de la capa de presentación (UI/3D). Esto permite que las reglas físicas sean independientes de la lógica de renderizado.

### Estructura de Directorios

```text
src/
├── domain/                 # 🧠 NÚCLEO (Lógica Pura)
│   ├── models/             # Tipos (LatticeParams, AtomType, etc.)
│   └── services/           # LatticeService.ts (Cálculo de vectores, posiciones, FE)
│
├── presentation/           # 🎨 CAPA DE INTERFAZ (UI + 3D)
│   ├── components/         # Componentes UI (GlassPanel, Sliders)
│   ├── scene/              # Componentes R3F (LatticeModel, Atoms)
│
├── App.tsx                 # Inyección de dependencias y Estado Global
```

### Flujo de Datos

1.  **Input:** El usuario modifica un parámetro (ej. Ángulo $\gamma$) en la UI.
2.  **Domain:** `LatticeService` recalcula los vectores base $(\vec{a}, \vec{b}, \vec{c})$ y las posiciones atómicas usando trigonometría pura.
3.  **Presentation:** React actualiza el estado y R3F renderiza eficientemente los cambios usando `InstancedMesh` para mantener 60 FPS incluso con cientos de átomos.

---

## 📦 Instalación y Uso

Este proyecto utiliza **pnpm** (recomendado) o npm.

1.  **Clonar el repositorio:**

    ```bash
    git clone https://github.com/luisrojass/bravais-lattice-simulator.git
    cd bravais-lattice-simulator
    ```

2.  **Instalar dependencias:**

    ```bash
    pnpm install
    ```

3.  **Correr servidor de desarrollo:**

    ```bash
    pnpm dev
    ```

4.  **Construir para producción:**

    ```bash
    pnpm build
    ```

---

Distribuido bajo la licencia MIT. Ver [LICENSE](./LICENSE) para más información.
