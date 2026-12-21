# Laboratorio de Relatividad Especial

Laboratorio interactivo de Relatividad Especial desarrollado con **HTML, CSS, JavaScript nativo y Three.js**, validado numéricamente con **Python**.

## Pregunta central

> ¿Cómo cambia la descripción de un mismo fenómeno cuando cambia el sistema de referencia?

## Recorrido conceptual

```text
A: Postulados (3D) → B: Lorentz y Bondi → C: Minkowski (núcleo visual) → D: Consecuencias, Evidencia e Impacto
```

El **Diagrama de Minkowski** (Panel C) es el núcleo visual del laboratorio: conecta el álgebra de las transformaciones de Lorentz (Panel B) con la causalidad y las consecuencias físicas exploradas en el Panel D.

## Estructura del proyecto

```text
RelatividadEspecial/
│
├── index.html                        ← Índice principal con los 4 paneles
├── Compendio_Fisico_Matematico_RE.md ← Compendio teórico-matemático y mapa rúbrica EV01
├── Guion_Video_EV01.md               ← Guion estructurado (~7 min) para Evaluación 1
├── Laboratorio_de_Relatividad_Especial.md ← Documento de diseño inicial
├── RE.pdf                            ← Apuntes oficiales del curso (UdeC)
├── EV01.pdf                          ← Pauta y rúbrica de Evaluación 1
│
├── panels/
│   ├── panel-a.html                  ← A: Postulados, simultaneidad 3D y velocidades  ✅
│   ├── panel-b.html                  ← B: Transformaciones de Lorentz, Δs² y Bondi    ✅
│   ├── panel-c.html                  ← C: Diagrama de Minkowski (núcleo visual)       ✅
│   └── panel-d.html                  ← D: Dilatación, contracción, evidencia y E=mc²  ✅
│
├── css/
│   ├── main.css                      ← Variables, reset y tipografía
│   ├── layout.css                    ← Header, footer y grids
│   ├── components.css                ← Tarjetas, botones y canvas
│   └── panels.css                    ← Estilos específicos de los paneles
│
├── js/
│   ├── main.js                       ← Estado global e inicialización
│   ├── lib/
│   │   ├── three.min.js              ← Three.js (visor 3D del Panel A)
│   │   └── OrbitControls.js          ← Control de cámara 3D
│   ├── physics/
│   │   └── lorentz.js                ← Motor físico: γ, Lorentz, Δs² y velocidades    ✅
│   └── panels/
│       ├── panel-a.js                ← Simulación 3D y cálculos del Panel A
│       ├── panel-b.js                ← Cálculos e interactividad del Panel B
│       ├── panel-b-bondi.js          ← Radar de Bondi (factor k) y Paradoja de Gemelos
│       ├── panel-c.js                ← Diagrama de Minkowski interactivo del Panel C
│       └── panel-d.js                ← Reloj de luz, escáner, muones y dinámica E=mc²
│
└── python/
    └── validation/
        └── lorentz_validation.py     ← Validación independiente (solo stdlib: math)   ✅
```

## Estado de los paneles

| Panel | Tema | Rol | Estado |
| :--- | :--- | :--- | :---: |
| **A** | Postulados de Einstein | Crisis clásica, vagón 3D (simultaneidad) y composición de velocidades | ✅ Completo |
| **B** | Transformaciones de Lorentz | Coordenadas, simultaneidad, intervalo $\Delta s^2$ y Radar de Bondi ($k$) | ✅ Completo |
| **C** | **Diagrama de Minkowski** | **Núcleo visual:** eventos arrastrables, cono de luz y causalidad | ✅ Completo |
| **D** | Dilatación, Contracción, Evidencia e Impacto | Reloj de luz, 4 pruebas experimentales, muones, $E = mc^2$ e impacto | ✅ Completo |

## Cómo abrir el laboratorio

Abrir **`index.html`** directamente en el navegador. No requiere servidor web ni dependencias externas.

## Validación Python

El script `python/validation/lorentz_validation.py` solo requiere la biblioteca estándar de Python (`math`). Para ejecutarlo desde WSL:

```bash
python3 python/validation/lorentz_validation.py
```

## Principios de diseño

- **KISS**: JavaScript nativo (y Three.js local únicamente para el visor 3D del Panel A).
- **SRP**: motor matemático (`js/physics/lorentz.js`) desacoplado de la interfaz y validado de forma independiente en Python.
- **Alineación con `RE.pdf` y `EV01.pdf`**: notación unificada $K / K'$, signatura $(+,-)$ para $\Delta s^2 = c^2\Delta t^2 - \Delta x^2$ y mapa explícito con la rúbrica de evaluación en `Compendio_Fisico_Matematico_RE.md`.
