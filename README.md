# Laboratorio de Relatividad Especial

Laboratorio interactivo de Relatividad Especial desarrollado con **HTML, CSS, JavaScript nativo y Three.js**, validado numéricamente con **Python** y alineado con los apuntes del curso (`RE.pdf`, Dr. Guillermo Rubilar — UdeC) y la Evaluación 1 (`EV01.pdf`).

## Pregunta central

> ¿Cómo cambia la descripción de un mismo fenómeno cuando cambia el sistema de referencia?

## Recorrido conceptual

```text
A: Postulados (3D) → B: Lorentz y Bondi → C: Minkowski (núcleo visual) → D: Consecuencias, Evidencia e Impacto
```

El **Diagrama de Minkowski** (Panel C) es el núcleo visual del laboratorio: conecta el álgebra de las transformaciones de Lorentz y el factor $k$ de Bondi (Panel B) con la estructura causal y las consecuencias físicas exploradas en el Panel D.

## Paneles interactivos

| Panel | Tema | Contenidos y visualizaciones principales | Estado |
| :--- | :--- | :--- | :---: |
| **A** | **Postulados de Einstein** | Crisis clásica (Galileo/Newton vs. Maxwell 1864, éter y Michelson–Morley 1887), los 2 postulados y **Vagón de Einstein 3D** con reloj HUD y etiquetas 3D: **Modo 1** (simultaneidad $t_P < t_Q$ en $K$ vs. $t'_P = t'_Q$ en $K'$, unidades en `s-luz`) y **Modo 2** (composición de velocidades en 3 carriles: Galileo rojo $u'+v$, Luz amarilla $c$ y Einstein verde $u < c$). | ✅ Completo |
| **B** | **Transformaciones de Lorentz** | **B.1** Coordenadas $(x, t) \to (x', t')$ y tabla de factores ($\beta, \gamma, \gamma\beta, k, \Delta s^2$) sobre Minkowski 1:1 ($45^\circ$); **B.2** Simultaneidad algebraica; **B.3** Gráfica $\Delta x'^2(\beta)$, $c^2\Delta t'^2(\beta)$ vs. invariante plano $\Delta s'^2$ ($\beta \in [0, 0.99]$); **B.4** Radar de Bondi (factor $k$) y Paradoja de los Gemelos. | ✅ Completo |
| **C** | **Diagrama de Minkowski** | **Núcleo visual manipulable** con estados independientes por pestaña y eventos arrastrables con mouse/touch: **C.1** Eventos, proyecciones en $K/K'$ e hipérbolas invariantes; **C.2** Cono de luz sombreado y clasificación causal ($A \to B$); **C.3** Planos de simultaneidad e inversión temporal. | ✅ Completo |
| **D** | **Dilatación, Contracción, Evidencia e Impacto** | **D.1** Reloj de luz animado (Pitágoras), Doppler transversal y las 4 confirmaciones experimentales (Ives–Stilwell 1938, Hafele–Keating 1972 / Chou 2010, muones cósmicos y CERN 1977, GPS); **D.2** Escáner de contracción $L = L_0/\gamma$, dualidad Tierra–Muón por 3 vías y Paradoja de la Pértiga y el Granero; **D.3** Dinámica ($p = \gamma mv$, $E = \gamma mc^2$, $E^2 - (pc)^2 = E_0^2$), curva interactiva hasta $\beta = 0.9995$ y las 4 áreas de impacto en la física moderna. | ✅ Completo |

## Estructura del proyecto

```text
RelatividadEspecial/
│
├── index.html                             ← Índice principal con los 4 paneles
├── Compendio_Fisico_Matematico_RE.md      ← Compendio teórico-matemático y mapa de rúbrica EV01
├── Guion_Video_EV01.md                    ← Guion estructurado (~7 min) alineado a EV01.pdf
├── Laboratorio_de_Relatividad_Especial.md ← Documento de diseño inicial
├── RE.pdf                                 ← Apuntes oficiales del curso (UdeC)
├── EV01.pdf                               ← Pauta y rúbrica de Evaluación 1
│
├── panels/
│   ├── panel-a.html                       ← Panel A: Postulados, simultaneidad 3D y velocidades
│   ├── panel-b.html                       ← Panel B: Transformaciones de Lorentz, Δs² y Bondi
│   ├── panel-c.html                       ← Panel C: Diagrama de Minkowski (arrastrable)
│   └── panel-d.html                       ← Panel D: Dilatación, contracción, evidencia y E = mc²
│
├── css/
│   ├── main.css                           ← Variables, reset y tipografía
│   ├── layout.css                         ← Header, footer y grids
│   ├── components.css                     ← Tarjetas, botones y canvas
│   └── panels.css                         ← Estilos específicos de paneles y HUD 3D
│
├── js/
│   ├── main.js                            ← Estado global e inicialización
│   ├── lib/
│   │   ├── three.min.js                   ← Three.js local (visor 3D del Panel A)
│   │   └── OrbitControls.js               ← Control de cámara 3D
│   ├── physics/
│   │   └── lorentz.js                     ← Motor físico: γ, Lorentz, Δs² y velocidades
│   └── panels/
│       ├── panel-a.js                     ← Simulación 3D, HUD y cálculos del Panel A
│       ├── panel-b.js                     ← Álgebra, diagramas 1:1 y curvas del Panel B
│       ├── panel-b-bondi.js               ← Radar de Bondi (factor k) y Paradoja de Gemelos
│       ├── panel-c.js                     ← Diagrama de Minkowski interactivo del Panel C
│       └── panel-d.js                     ← Reloj de luz, escáner, muones y dinámica E = mc²
│
└── python/
    └── validation/
        └── lorentz_validation.py          ← Validación numérica independiente (stdlib: math)
```

## Convenciones físicas unificadas

- **Sistemas inerciales:** $K$ (reposo / laboratorio) y $K'$ (en movimiento a $v = \beta c$), consistente con `RE.pdf`.
- **Factor de Bondi:** $k = \sqrt{(1+\beta)/(1-\beta)}$ (en minúscula en todos los paneles, reservando $K$ para el sistema inercial).
- **Intervalo espacio-temporal:** signatura $(+,-)$, $\Delta s^2 = c^2\Delta t^2 - \Delta x^2$ (con $c = 1$ en los diagramas de Minkowski de los Paneles B y C).
- **Unidades dimensionalmente exactas:** distancias en `s-luz` en el Vagón 3D ($L_0 = 1.00\text{ s-luz}$), y $E, E_0, K, pc$ en `MeV` (o `J`) en la tabla dinámica del Panel D.

## Cómo abrir el laboratorio

Abrir **`index.html`** directamente en el navegador. No requiere servidor web ni dependencias externas.

## Validación Python

El script `python/validation/lorentz_validation.py` utiliza únicamente la biblioteca estándar de Python (`math`). Para ejecutarlo desde WSL:

```bash
python3 python/validation/lorentz_validation.py
```

## Material para Evaluación 1 (`EV01.pdf`)

- **[Compendio_Fisico_Matematico_RE.md](Compendio_Fisico_Matematico_RE.md):** recopila toda la física y matemática de los 4 paneles con un mapa explícito de los 4 criterios de la rúbrica (16 pts).
- **[Guion_Video_EV01.md](Guion_Video_EV01.md):** guion paso a paso (~7 min, límite 10 min) con acciones en pantalla, bloques `🎯 Foco Rúbrica EV01` y checklist de entrega (OneDrive + enlace con permiso de lectura en Canvas).
