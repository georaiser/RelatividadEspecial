# Compendio Físico y Matemático — Laboratorio de Relatividad Especial

**Curso:** Diplomado en Física Moderna — Asignatura: Relatividad Especial (Dr. Guillermo Rubilar, UdeC)  
**Fuentes base:** Apuntes del curso (`RE.pdf`), Pauta de Evaluación 1 (`EV01.pdf`), Paneles interactivos `A`–`D` del laboratorio y script de validación `python/validation/lorentz_validation.py`.

> **Propósito de este documento:** Recopilar de forma rigurosa toda la física, las derivaciones matemáticas y las explicaciones conceptuales desplegadas en los 4 paneles del laboratorio, resaltando explícitamente los elementos exigidos por la rúbrica de **Evaluación 1 (`EV01.pdf`)**.

---

## 0. Mapa de Alineación con la Rúbrica `EV01.pdf`

La evaluación consiste en un **video de máximo 10 minutos** (formato libre, rol de divulgador o docente, subido a **OneDrive** y compartido en **Canvas** con permiso de lectura) donde se debe explicar con palabras propias:
1. Qué es la Teoría Especial de la Relatividad (TER).
2. Sus postulados fundamentales.
3. Sus consecuencias físicas más importantes.
4. Su impacto en la física en general.

### Tabla maestra de criterios (`EV01.pdf`, máx. 16 pts)

| Criterio (`EV01.pdf`) | Nivel Excelente (4 pts) | Dónde se cubre en este compendio | Panel de apoyo |
| :--- | :--- | :--- | :--- |
| **1. Dominio de Contenido y Rigor Científico** | Explica con precisión y sin errores conceptuales los principios de la teoría; manejo fluido del lenguaje físico. | Secciones **2** (postulados, simultaneidad, velocidades), **3** (Lorentz, Bondi, $\Delta s^2$), **4** (Minkowski y causalidad) y **5** (dilatación, contracción, dinámica $E = mc^2$). | Paneles **A, B, C, D** |
| **2. Contextualización Histórica y Epistemológica** | Contextualiza el problema como una crisis del paradigma clásico y valora su impacto en el desarrollo de la ciencia. | Sección **2.1** (Galileo/Newton vs. Maxwell, éter, Michelson–Morley 1887) y Sección **5.5** (física nuclear, Relatividad General 1915–1916, Dirac 1928 y antimateria). | Panel **A** y Panel **D (D.3)** |
| **3. Capacidad de Síntesis y Estructura** | Articula los conceptos de forma fluida, lógica y conectada en el tiempo establecido ($\le 10$ min), con introducción, desarrollo y conclusión claros. | Hilo conductor único: *Crisis → Postulados → Álgebra (Lorentz) → Geometría (Minkowski) → Consecuencias + Evidencia → Impacto*. Ver `Guion_Video_EV01.md` (~7 min). | `index.html` → **A → B → C → D** |
| **4. Recursos Didácticos y Explicación Propia** | No memoriza ni lee mecánicamente; usa analogías y ejemplos efectivos apoyados por el recurso visual. | Analogías y demostraciones interactivas resaltadas en los bloques **🎯 Clave EV01** de cada sección (vagón 3D, radar de Bondi, reloj de luz, muones, pértiga y granero). | Simulaciones en vivo **A–D** |

---

## 1. Convenciones, Notación y Constantes

Para mantener total coherencia con `RE.pdf` y con el motor numérico (`js/physics/lorentz.js` y `python/validation/lorentz_validation.py`):

- **Sistemas de Referencia Inerciales (SRI):**
  - $K$: sistema en reposo de laboratorio (coordenadas $t, x$ o $ct, x$).
  - $K'$: sistema comóvil que se desplaza con velocidad constante $v$ a lo largo del eje $+x$ respecto de $K$ (coordenadas $t', x'$ o $ct', x'$). Sus orígenes coinciden en el evento común $O$: $(ct, x) = (ct', x') = (0, 0)$.
- **Velocidad de la luz (valor exacto en el SI desde 1983):**
  $$c := 299\,792\,458\text{ m/s} \approx 3 \times 10^8\text{ m/s} \approx 0.2998\text{ km}/\mu\text{s}$$
- **Parámetros adimensionales fundamentales:**
  $$\beta := \frac{v}{c} \quad (|\beta| < 1), \qquad \gamma := \frac{1}{\sqrt{1 - \beta^2}} \ge 1, \qquad k := \sqrt{\frac{1 + \beta}{1 - \beta}}$$
- **Unidades naturales ($c = 1$):** Usadas en `lorentz.js`, Panel B y Panel C, donde tiempo y espacio tienen la misma dimensión ($ct \equiv t$).
- **Signatura del intervalo espacio-temporal:** $(+,-)$, es decir $\Delta s^2 := c^2(\Delta t)^2 - (\Delta x)^2$ (coincide con `RE.pdf`, diaps. 49 y 66).

---

## 2. Panel A — Crisis Clásica, Postulados de Einstein, Simultaneidad y Composición de Velocidades

### 2.1 Contextualización histórica y crisis del paradigma clásico (`RE.pdf`, diaps. 9–26)

A fines del siglo XIX coexistían dos pilares de la física clásica que resultaron mutuamente incompatibles:

1. **Mecánica de Galileo y Newton (1632–1687):**
   - Asume **tiempo absoluto** ($dt = dt' \implies t' = t$).
   - Las coordenadas entre dos SRI $K$ y $K'$ se relacionan mediante las **Transformaciones de Galileo**:
     $$\vec{x}' = \vec{x} - \vec{b} - \vec{V}t, \qquad t' = t$$
   - De aquí resulta la adición lineal de velocidades:
     $$\vec{v}' = \vec{v} - \vec{V}$$
   - Toda onda mecánica (como el sonido, $v_s \approx 343\text{ m/s}$ en el aire) tiene una rapidez definida únicamente respecto al SRI en el que su medio material está en reposo.

2. **Electromagnetismo de Maxwell (1864):**
   - Las ecuaciones de Maxwell predicen ondas electromagnéticas que se propagan en el vacío con una rapidez fija determinada por constantes universales:
     $$c = \frac{1}{\sqrt{\varepsilon_0 \mu_0}} \approx 3 \times 10^8\text{ m/s}$$
   - **El conflicto:** Las ecuaciones de Maxwell *no* son invariantes bajo las transformaciones de Galileo. Si $c$ dependiera del observador, debería existir un SRI privilegiado donde el medio de propagación de la luz —el hipotético **éter luminífero**— estuviera en reposo.

3. **Experimento de Michelson y Morley (1887) (`RE.pdf`, diaps. 16–24):**
   - Usando un interferómetro con brazos perpendiculares $L_{AB}$ (paralelo al supuesto viento de éter de rapidez $v$) y $L_{AC}$ (perpendicular), la física clásica predecía tiempos de vuelo de ida y vuelta:
     $$t_{ABA} = \frac{L_{AB}}{c+v} + \frac{L_{AB}}{c-v} = \frac{2L_{AB}}{c}\frac{1}{1-\beta^2}, \qquad t_{ACA} = \frac{2L_{AC}}{c}\frac{1}{\sqrt{1-\beta^2}}$$
   - Al rotar el interferómetro $90^\circ$, para $\beta \ll 1$ y longitud efectiva $L = (L_{AB}+L_{AC})/2$, debía aparecer una diferencia de fase:
     $$(\Delta\varphi)_{\text{rot}} = 2\pi\nu(\Delta t - \Delta t') \approx 4\pi \frac{L}{\lambda}\beta^2$$
   - Con $L \approx 11\text{ m}$, $\lambda \approx 5.9 \times 10^{-7}\text{ m}$ y $v \approx 3 \times 10^4\text{ m/s}$ (traslación terrestre, $\beta \approx 10^{-4}$), se esperaba un corrimiento de $\Delta\varphi \approx 0.4\pi$ ($\approx 0.4$ franjas, bien por encima de la sensibilidad de $0.01$ franjas).
   - **Resultado nulo:** No se observó corrimiento alguno. Las hipótesis *ad hoc* (como la contracción de Lorentz–FitzGerald $L'_{AB} = L_{AB}\sqrt{1-\beta^2}$) no ofrecían una teoría completa y consistente.

### 2.2 Los dos postulados de Einstein (1905) (`RE.pdf`, diaps. 25–32)

En 1905, Albert Einstein desechó el éter y reconstruyó la cinemática a partir de dos postulados:

1. **Primer Postulado (Principio de Relatividad):** Las leyes de la física (tanto mecánicas como electromagnéticas) y sus efectos son idénticos en todos los sistemas de referencia inerciales. Ningún experimento interno distingue el reposo absoluto del movimiento rectilíneo uniforme.
2. **Segundo Postulado (Invariancia de la velocidad de la luz):** La rapidez de la luz en el vacío es la máxima permitida y tiene exactamente el mismo valor $c$ en todo SRI, independientemente del movimiento de la fuente o del observador.

**Consecuencia epistemológica sobre distancias y rigidez (`RE.pdf`, diaps. 31–32):**
- La existencia de una velocidad finita máxima $c$ es **incompatible con el concepto de cuerpo rígido** (que requeriría propagación instantánea de interacciones).
- El concepto de distancia absoluta se reemplaza por medidas operacionales de **tiempo propio** (relojes locales + señales luminosas), lo que fundamenta la definición actual del metro en el SI.

### 2.3 Relatividad de la simultaneidad: El Vagón de Einstein (`RE.pdf`, diaps. 51–55; Panel A Modo 1)

Un vagón de longitud propia $d_0 = 2L_0$ viaja a velocidad $v = \beta c$ respecto al andén $K$. En el evento común $O$ se emite un destello desde el centro hacia la pared trasera ($P$, detector A) y la pared delantera ($Q$, detector B).

| Evento | Descripción | En el vagón $K'$: $(ct', x')$ | En el andén $K$: $(ct, x)$ | Tiempos en $K$ vía $k$ |
| :--- | :--- | :---: | :---: | :---: |
| **$O$** | Emisión central | $(0,\, 0)$ | $(0,\, 0)$ | $t_O = 0$ |
| **$P$** | Impacto trasero (Det. A) | $\left(\frac{d_0}{2},\, -\frac{d_0}{2}\right)$ | $\left(\frac{\gamma d_0}{2}(1-\beta),\, -\frac{\gamma d_0}{2}(1-\beta)\right)$ | $t_P = \dfrac{L_0/c}{k}$ |
| **$Q$** | Impacto delantero (Det. B) | $\left(\frac{d_0}{2},\, +\frac{d_0}{2}\right)$ | $\left(\frac{\gamma d_0}{2}(1+\beta),\, +\frac{\gamma d_0}{2}(1+\beta)\right)$ | $t_Q = \left(\dfrac{L_0}{c}\right) k$ |

- **En $K'$:** $\Delta t'_{PQ} = 0$ (eventos simultáneos; en la simulación 3D con $L_0 = 1.00\text{ s-luz}$, $t'_P = t'_Q = 1.00\text{ s}$ y $x'_P = -1.00\text{ s-luz}$, $x'_Q = +1.00\text{ s-luz}$).
- **En $K$:** El detector trasero avanza hacia el pulso y el delantero se aleja, generando un desfase temporal:
  $$\Delta t_{PQ} = t_Q - t_P = \frac{1}{c}\gamma\beta d_0 = \gamma \frac{v\,d_0}{c^2} > 0$$
  Para $\beta = 0.60$ ($\gamma = 1.25$, $k = 2.00$): $t_P = 0.50\text{ s}$ ($x_P = -0.50\text{ s-luz}$), $t_Q = 2.00\text{ s}$ ($x_Q = +2.00\text{ s-luz}$) y $\Delta t_{PQ} = 1.50\text{ s}$.
- **Medir vs. Ver (Contracción de Lorentz vs. Efecto Terrell–Penrose):** El visor 3D muestra las *coordenadas simultáneas* en $K$ (el vagón contraído $L = L_0/\gamma$), que son físicamente necesarias para que el desfase resulte proporcional a $\gamma$ y no a $\gamma^2$. Una cámara fotográfica real, debido al tiempo de vuelo de los fotones hacia la lente, vería un objeto compacto a distancia *ópticamente rotado en 3D* (Terrell–Penrose, 1959).

### 2.4 Ley relativista de composición de velocidades (`RE.pdf`, diaps. 42–44; Panel A Modo 2)

Considerando tres observadores inerciales $A, B, C$ que intercambian pulsos de luz, el factor de Bondi satisface la regla multiplicativa:
$$k_{AC} = k_{AB}\,k_{BC} \quad \text{con} \quad k_{ij} = \sqrt{\frac{1 + v_{ji}/c}{1 - v_{ji}/c}}$$
Despejando $v_{CA}$ se obtiene la **ley relativista de composición de velocidades (1D)**:
$$u = \frac{u' + v}{1 + \dfrac{u' v}{c^2}} \qquad \left(\text{inversa: } u' = \frac{u - v}{1 - \dfrac{u v}{c^2}}\right)$$

- **Propiedades clave:**
  1. *Invarianza de $c$:* Si $u' = c$, entonces $u = (c + v)/(1 + v/c) = c$.
  2. *Límite sublumínico:* Si $|u'| < c$ y $|v| < c$, entonces estrictamente $|u| < c$.
  3. *Principio de correspondencia:* Si $u', v \ll c$, se recupera Galileo $u \approx u' + v$.
- **Ejemplo del Panel A en $K$ ($\beta = 0.60$, $u' = 0.50c$):**
  - Galileo (cono rojo superior): $u = 0.50c + 0.60c = 1.1000c > c$ (adelanta al pulso amarillo de luz de referencia $c$ y viola el límite causal).
  - Einstein/Lorentz (cono verde central): $u = \frac{1.10c}{1 + 0.30} = 0.8462c < c$ (permanece siempre detrás del pulso de luz).
  - *Nota sobre $K'$ (cabina en reposo):* Dentro del vagón, $u'$ es el dato propio medido respecto a la cabina, por lo que en $K'$ Galileo y Einstein coinciden en $u'$; la divergencia entre ambos surge al transformar la velocidad al andén $K$.

### 2.5 Síntesis: Relativo vs. Invariante

| Magnitudes relativas (dependen del SRI) | Magnitudes invariantes (iguales en todo SRI) |
| :--- | :--- |
| Coordenadas $(ct, x)$ de un evento | Rapidez de la luz en el vacío $c$ |
| Simultaneidad de eventos distantes | Intervalo espacio-temporal $\Delta s^2 = c^2\Delta t^2 - \Delta x^2$ |
| Duración de intervalos (dilatación) y longitudes (contracción) | Leyes de la física y orden causal ($\Delta s^2 > 0$) |
| Energía $E$ y momentum $\vec{p}$ por separado | Masa en reposo $m$ (vía $E^2 - p^2c^2 = m^2c^4$) y carga eléctrica |

> **🎯 Clave EV01 (Panel A):** Este panel cubre el **Criterio 2 (Contextualización Histórica)** al presentar la crisis Newton vs. Maxwell y Michelson–Morley (1887) como ruptura de paradigma, y el **Criterio 1 y 4** al demostrar visualmente en 3D por qué el 2.º postulado destruye la simultaneidad absoluta y limita la suma de velocidades a $c$.

---

## 3. Panel B — Transformaciones de Lorentz, Factor $k$ de Bondi, Intervalo $\Delta s^2$ y Paradoja de los Gemelos

### 3.1 Definición operacional de coordenadas y deducción de Lorentz vía Bondi (`RE.pdf`, diaps. 33–48; Tab B.1)

Un observador inercial $K$ asigna coordenadas $(t, x)$ a un evento lejano $P$ enviando un pulso de luz en su tiempo propio $T_1$ y recibiendo el eco en $T_2$:
$$x := \frac{c}{2}(T_2 - T_1), \qquad t := \frac{1}{2}(T_2 + T_1) \quad \Longleftrightarrow \quad T_1 = t - \frac{x}{c}, \quad T_2 = t + \frac{x}{c}$$

Para un segundo SRI $K'$ que se aleja de $K$ con velocidad $v = \beta c$, las señales de ida y vuelta están relacionadas por el **factor $k$ de Bondi**:
$$t' - \frac{x'}{c} = k\left(t - \frac{x}{c}\right), \qquad t + \frac{x}{c} = k\left(t' + \frac{x'}{c}\right)$$
donde $k = \sqrt{\frac{1+\beta}{1-\beta}}$ cumple las identidades:
$$\gamma = \frac{1}{2}\left(k + \frac{1}{k}\right) = \frac{1}{\sqrt{1-\beta^2}}, \qquad \gamma\beta = \frac{1}{2}\left(k - \frac{1}{k}\right)$$

Resolviendo el sistema lineal se obtienen los **Boosts de Lorentz** (en dirección $x$):

| Dirección | Forma estándar (SI) | Unidades naturales ($c = 1$) |
| :--- | :--- | :--- |
| **Directa ($K \to K'$)** | $x' = \gamma(x - vt), \quad t' = \gamma\left(t - \dfrac{vx}{c^2}\right)$ | $x' = \gamma(x - \beta t), \quad t' = \gamma(t - \beta x)$ |
| **Inversa ($K' \to K$)** | $x = \gamma(x' + vt'), \quad t = \gamma\left(t' + \dfrac{vx'}{c^2}\right)$ | $x = \gamma(x' + \beta t'), \quad t = \gamma(t' + \beta x')$ |

- **Límite clásico:** Cuando $c \to \infty$ (o $\beta \ll 1$), $\gamma \to 1$ y $vx/c^2 \to 0$, recuperando $x' = x - vt$ y $t' = t$.
- **Ejemplos clave en Panel B (escala 1:1 con cono de luz a $45^\circ$):**
  - **Tab B.1:** Evento $E = (x, t) = (3, 2)$ con $\beta = 0.60$ ($\gamma = 1.25$, $k = 2.00$): $x' = 2.25$, $t' = 0.25$ y $\Delta s^2 = 2^2 - 3^2 = -5 = (0.25)^2 - (2.25)^2 = \Delta s'^2$.
  - **Tabs B.2 y B.3:** Preset *Temporal* $A=(0,0), B=(2,4) \implies \Delta s^2 = 4^2 - 2^2 = +12 > 0$; preset *Espacial puro* $A=(-2,0), B=(2,0) \implies \Delta s^2 = -16 < 0$.

### 3.2 Simultaneidad algebraica (Tab B.2)

Para dos eventos $A$ y $B$ separados por $(\Delta t, \Delta x)$ en $K$:
$$\Delta t' = \gamma\left(\Delta t - \frac{v\,\Delta x}{c^2}\right) = \gamma(\Delta t - \beta\,\Delta x) \quad (c=1)$$
Si son simultáneos en $K$ ($\Delta t = 0$) pero están separados espacialmente ($\Delta x \neq 0$), entonces $\Delta t' = -\gamma\beta\Delta x \neq 0$: dejan de ser simultáneos en $K'$.

### 3.3 Intervalo espacio-temporal e invarianza (`RE.pdf`, diaps. 49–50, 66–67; Tab B.3)

Multiplicando las dos relaciones de Bondi en coordenadas nulas $(ct' - x') = k(ct - x)$ y $(ct' + x') = k^{-1}(ct + x)$, el factor $k \cdot k^{-1} = 1$ se cancela inmediatamente:
$$(ct')^2 - (x')^2 = (ct)^2 - x^2 \implies \Delta s'^2 = c^2(\Delta t')^2 - (\Delta x')^2 = c^2(\Delta t)^2 - (\Delta x)^2 = \Delta s^2$$

| Condición | Clasificación | Región respecto al cono de luz | Significado físico e invariante propio |
| :--- | :--- | :--- | :--- |
| **$\Delta s^2 > 0$** | **Tipo tiempo** (*timelike*) | Interior ($v < c$) | Conexión causal posible. Orden temporal absoluto. Existe SRI comóvil ($\Delta x' = 0$) donde $\Delta\tau = \sqrt{\Delta s^2}/c$. |
| **$\Delta s^2 = 0$** | **Tipo luz** (*lightlike*) | Superficie ($v = c$) | Conectables únicamente por fotones/señales luminosas. $\Delta\tau = 0$. |
| **$\Delta s^2 < 0$** | **Tipo espacio** (*spacelike*) | Exterior ($v > c$) | Sin conexión causal. Existe SRI donde son simultáneos ($\Delta t' = 0$) y el orden temporal puede invertirse. Distancia propia $\Delta L = \sqrt{-\Delta s^2}$. |

### 3.4 Efecto Doppler relativista y Paradoja de los Gemelos (`RE.pdf`, diaps. 39–41; Tab B.4)

- **Efecto Doppler longitudinal relativista:** Si un observador emite pulsos cada $(\Delta T)_A$, el receptor $B$ que se aleja a velocidad $v_{BA}$ los recibe cada $(\Delta T)_B = k(\Delta T)_A$, por lo que en frecuencias:
  $$\nu_B = \frac{\nu_A}{k} = \nu_A\sqrt{\frac{c - v_{BA}}{c + v_{BA}}}$$
  - $v_{BA} > 0$ (alejándose): $k > 1$, $\nu_B < \nu_A$ (**redshift**, $z := \frac{\nu_A}{\nu_B} - 1 = \frac{v_{BA}}{c} + O(\beta^2)$).
  - $v_{BA} < 0$ (acercándose): $k < 1$, $\nu_B > \nu_A$ (**blueshift**).
- **Paradoja de los Gemelos vía Radar de Bondi (Tab B.4):**
  - El Viajero viaja $n$ años propios de ida y $n$ años propios de vuelta (total $\tau_{\text{Viajero}} = 2n$), emitiendo un destello por año propio.
  - Gema (en reposo en la Tierra, un único SRI) recibe los $n$ destellos de ida espaciados por $k$ años ($t_{\text{ida}} = n k$) y los $n$ destellos de vuelta espaciados por $1/k$ años ($t_{\text{vuelta}} = n/k$):
    $$t_{\text{Gema}} = n\left(k + \frac{1}{k}\right) = 2\gamma n > 2n = \tau_{\text{Viajero}}$$
  - **Resolución física de la asimetría:** Los gemelos *no* son equivalentes porque Gema permanece siempre en el mismo SRI, mientras que el Viajero debe acelerar/invertir su velocidad en el punto de retorno, cambiando de un SRI de ida a otro de vuelta.

> **🎯 Clave EV01 (Panel B):** Refuerza el **Criterio 1 (Rigor Científico)** al mostrar que las transformaciones de Lorentz no son fórmulas arbitrarias, sino consecuencia directa de señales de luz (Bondi), y que aunque $x'$ y $t'$ cambian con $\beta$, $\Delta s^2$ es un invariante absoluto.

---

## 4. Panel C — Diagrama de Minkowski (Núcleo Visual del Espacio-Tiempo)

El diagrama de Minkowski (`RE.pdf`, diaps. 29–30, 54, 64–67) convierte el álgebra de Lorentz en **geometría hiperbólica** en el plano $(x, ct)$:

### 4.1 Ejes inclinados y líneas de mundo (Tab C.1)
- **Ejes de $K$:** Eje espacial $x$ (horizontal, $ct = 0$) y eje temporal $ct$ (vertical, $x = 0$).
- **Rayos de luz:** Rectas a $\pm 45^\circ$ ($x = \pm ct$), idénticas para todos los SRI.
- **Ejes de $K'$ (rotación hiperbólica / "tijera" hacia el cono de luz):**
  - **Eje $ct'$** (línea de mundo del origen de $K'$, donde $x' = 0$): $x = \beta\,ct$ (pendiente $\frac{\Delta(ct)}{\Delta x} = \frac{1}{\beta}$).
  - **Eje $x'$** (línea de simultaneidad $ct' = 0$ en $K'$): $ct = \beta\,x$ (pendiente $\frac{\Delta(ct)}{\Delta x} = \beta$).
  - Cuando $\beta \to 1$, ambos ejes $ct'$ y $x'$ colapsan sobre la diagonal de luz $ct = x$.
- **Hipérbolas de calibración invariantes:** Las curvas $c^2t^2 - x^2 = \pm 1$ fijan la escala unitaria en todos los SRI simultáneamente.

### 4.2 Cono de luz y estructura causal (Tab C.2)
- El **cono de luz** centrado en un evento $A$ divide el espacio-tiempo en tres regiones absolutas:
  1. **Futuro absoluto** ($\Delta s^2 > 0, \Delta t > 0$): eventos alcanzables desde $A$ por partículas masivas ($v < c$).
  2. **Pasado absoluto** ($\Delta s^2 > 0, \Delta t < 0$): eventos que pueden haber influido causalmente en $A$.
  3. **Exterior o región tipo espacio ("limbo")** ($\Delta s^2 < 0$): sin conexión causal posible con $A$ (requeriría señales superluminales $v > c$).
- Al variar $\beta$, el cono de luz no se deforma y ningún evento cruza de una región a otra: **la causalidad es invariante**.

### 4.3 Planos de simultaneidad e inversión temporal (Tab C.3)
- Las líneas de simultaneidad en $K$ son horizontales ($\Delta ct = 0$); en $K'$ son paralelas al eje $x'$ ($\Delta ct = \beta\Delta x$).
- Para cualquier par de eventos separados de modo **tipo espacio** ($\Delta s^2 < 0$, es decir $|\Delta ct| < |\Delta x|$), existe un observador inercial con velocidad $\beta = \Delta(ct)/\Delta x$ ($|\beta| < 1$) para el cual ambos eventos son estrictamente simultáneos ($\Delta t' = 0$). Para velocidades mayores, **el orden temporal se invierte** sin violar la causalidad, porque dichos eventos no pueden influenciarse entre sí.

> **🎯 Clave EV01 (Panel C):** Aporta claridad visual al **Criterio 3 y 4** al mostrar en un solo golpe de vista por qué la relatividad de la simultaneidad *no* destruye la causalidad: el orden causa–efecto dentro del cono de luz es absoluto.

---

## 5. Panel D — Consecuencias Físicas, Evidencia Experimental, Dinámica ($E = mc^2$) e Impacto

### 5.1 Dilatación del tiempo y Efecto Doppler Transversal (`RE.pdf`, diaps. 56–62; Tab D.1)

- **Deducción por Lorentz:** Dos eventos que ocurren en la misma posición en el SRI comóvil $K'$ ($\Delta x' = 0$) están separados por el **tiempo propio** $\Delta t' = \Delta\tau = \Delta t_0$. Usando la transformación inversa $t = \gamma(t' + vx'/c^2)$:
  $$\Delta t = \gamma\,\Delta t_0 = \frac{\Delta t_0}{\sqrt{1 - \beta^2}} > \Delta t_0$$
- **Deducción geométrica (Reloj de Luz):** Un pulso rebota verticalmente entre espejos separados una distancia $L$ en $K'$ ($\Delta t_0 = 2L/c$). Desde el laboratorio $K$ (donde el reloj avanza a $v = \beta c$), el pulso recorre una hipotenusa de longitud $c\Delta t/2$ mientras el espejo avanza $v\Delta t/2$. Por el Teorema de Pitágoras:
  $$\left(\frac{c\Delta t}{2}\right)^2 = L^2 + \left(\frac{v\Delta t}{2}\right)^2 \implies \Delta t^2(1 - \beta^2) = \left(\frac{2L}{c}\right)^2 = \Delta t_0^2 \implies \Delta t = \gamma\,\Delta t_0$$
- **Efecto Doppler Transversal ($\theta = 90^\circ$):** Cuando una fuente se observa perpendicularmente a su movimiento, el Doppler clásico es nulo, pero la dilatación temporal reduce la frecuencia observada:
  $$f_\perp = \frac{f_0}{\gamma} = f_0\sqrt{1-\beta^2}, \qquad \frac{\Delta\lambda}{\lambda_0} = \gamma - 1 \approx \frac{1}{2}\beta^2$$

### 5.2 Las cuatro grandes confirmaciones experimentales (`RE.pdf`, diaps. 8, 61–62; Tab D.1)

1. **Efecto Doppler Transversal (predicción Einstein 1907; confirmación Ives & Stilwell, 1938):**
   - Átomos de hidrógeno a $v/c \approx 0.005$ mostraron $\Delta\lambda/\lambda_0 = \gamma - 1 \approx 1.25 \times 10^{-5}$.
   - Tests modernos mejorados: Saathoff et al. (2003, espectroscopía láser de iones rápidos, $v/c \approx 0.064$) y Reinhardt et al. (2007, relojes ópticos atómicos, $v/c \approx 0.03$).
2. **Relojes atómicos en aviones y relojes ópticos:**
   - **Hafele & Keating (1972):** Cuatro relojes atómicos de cesio ($^{133}\text{Cs}$) volando alrededor del mundo (este y oeste) verificaron el desfase relativista en nanosegundos respecto a tierra.
   - **Chou et al. (2010):** Relojes ópticos de iones de aluminio ($\text{Al}^+$) midieron dilatación temporal a solo $v \approx 10\text{ m/s}$ ($v/c \approx 3 \times 10^{-8}$, $\gamma - 1 \approx 4 \times 10^{-16}$).
3. **Muones atmosféricos y anillo de almacenamiento del CERN:**
   - **Rayos cósmicos (Rossi & Hall, 1941):** Muones con vida media propia $\tau_0 = 2.2\,\mu\text{s}$ creados a $h = 10\text{ km}$ viajando a $0.998c$ ($\gamma \approx 15.82$) dilatan su vida vista desde la Tierra a $\tau = \gamma\tau_0 \approx 34.8\,\mu\text{s}$, recorriendo $d \approx 10.4\text{ km}$ en vez de los $660\text{ m}$ clásicos.
   - **Anillo del CERN (Bailey et al., 1977):** Muones almacenados a $v \approx 0.99942c$ ($\gamma \approx 29.33$) extendieron su vida media a $\tau \approx 64.4\,\mu\text{s}$ con precisión del $0.1\%$ *(nota: con el valor redondeado $0.9994c$ usado en `RE.pdf` diap. 62 y en el preset del simulador, $\gamma = 28.87$, $\gamma - 1 \approx 28$ y $\tau = 63.52\,\mu\text{s}$)*.
4. **Sistema de Posicionamiento Global (GPS):**
   - Satélites a $20\,200\text{ km}$ de altura y $v \approx 3.9\text{ km/s}$: atraso de $-7.2\,\mu\text{s/día}$ por **Relatividad Especial** y adelanto de $+45.6\,\mu\text{s/día}$ por **Relatividad General** (menor gravedad), con corrección neta de $+38.4\,\mu\text{s/día}$. Sin ella, el error de posición superaría los **10 km diarios**.

### 5.3 Contracción de longitud y dualidad Tierra–Muón (Tab D.2)

- **Deducción por Lorentz:** Una barra en reposo en $K'$ tiene longitud propia $L_0 = \Delta x'$. Para medir su longitud $L = \Delta x$ desde $K$ mientras se mueve, ambos extremos deben registrarse **simultáneamente en $K$** ($\Delta t = 0$). Aplicando $\Delta x' = \gamma(\Delta x - v\Delta t)$:
  $$L_0 = \gamma(L - 0) \implies L = \frac{L_0}{\gamma} = L_0\sqrt{1 - \beta^2} < L_0$$
  Las dimensiones transversales permanecen invariantes ($y' = y$, $z' = z$).
- **Dualidad Tierra–Muón y tres vías equivalentes (Tab D.2):**
  - *Desde la Tierra ($K$):* la atmósfera mide $h = 10\text{ km}$ y la vida del muón se dilata ($\tau = \gamma\tau_0$).
  - *Desde el Muón ($K'$):* su vida es $\tau_0 = 2.2\,\mu\text{s}$, pero la atmósfera se contrae a $D = h/\gamma \approx 632\text{ m} < 660\text{ m}$.
  - Las tres vías de cálculo dan el mismo tiempo propio $\Delta t'$ del muón:
    1. **Lorentz:** $\Delta t' = \Delta t / \gamma$ (con $\Delta t = h/(\beta c)$).
    2. **Intervalo invariante:** $\Delta s^2 = (c\Delta t)^2 - h^2 = (c\Delta t')^2$.
    3. **Factor $k$ de Bondi:** $\gamma = \frac{1}{2}(k + k^{-1}) \implies \Delta t' = \Delta t/\gamma$.
  - Fracción de supervivencia: $N/N_0 = e^{-\Delta t'/\tau_0}$.
- **Paradoja de la Pértiga y el Granero:** Una pértiga de $L_0 = 10\text{ m}$ a $\beta = 0.866$ ($\gamma = 2$) se contrae a $5\text{ m}$ y cabe simultáneamente en un granero de $5\text{ m}$ (marco del granero $K$). En el marco del corredor ($K'$), el granero mide $2.5\text{ m}$, pero no hay choque porque por relatividad de la simultaneidad ($\Delta t' = -\gamma v\Delta x/c^2 \neq 0$) las dos puertas **no se cierran al mismo tiempo**.

### 5.4 Dinámica relativista y equivalencia masa–energía (`RE.pdf`, diaps. 68–75; Tab D.3)

Para preservar las leyes de conservación bajo transformaciones de Lorentz y respetar el límite de velocidad $c$, Einstein redefinió momentum y energía:

- **Momentum relativista:**
  $$\vec{p} = m\frac{d\vec{x}}{d\tau} = \gamma m\vec{v} = \frac{m\vec{v}}{\sqrt{1 - v^2/c^2}} \approx m\vec{v} + \frac{1}{2c^2}m\vec{v}v^2 + \cdots$$
- **Energía total, energía cinética y energía en reposo:**
  $$E = \gamma mc^2 = E_0 + K, \qquad E_0 = mc^2, \qquad K = (\gamma - 1)mc^2 \approx \frac{1}{2}mv^2 + \cdots$$
  Cuando $v \to c$, $\gamma \to \infty$ y $E \to \infty$: acelerar cualquier cuerpo con masa hasta $c$ requeriría energía infinita.
- **Relación invariante energía–momentum:**
  $$E^2 - (pc)^2 = (mc^2)^2 \iff E^2 = (pc)^2 + (mc^2)^2$$
  Para partículas sin masa en reposo ($m = 0$, como los **fotones**), resulta $E = pc$ ($p = E/c = h/\lambda$).

#### Ejemplos numéricos clave del laboratorio y `RE.pdf`

| Sistema / Partícula | Masa / Datos | Energía en reposo $E_0 = mc^2$ o $\Delta E$ | Referencia |
| :--- | :--- | :--- | :--- |
| **Electrón ($e^-$)** | $m \approx 9.11 \times 10^{-31}\text{ kg}$ | $8.19 \times 10^{-14}\text{ J} \approx 0.511\text{ MeV}$ | `RE.pdf` diap. 70; Panel D.3 |
| **Muón ($\mu^-$)** | $m \approx 207\,m_e$ | $105.66\text{ MeV}$ | Panel D.3; `lorentz_validation.py` |
| **Protón ($p^+$)** | $m \approx 1836\,m_e$ | $938.27\text{ MeV}$ | Panel D.3; `lorentz_validation.py` |
| **1 gramo de materia** | $m = 10^{-3}\text{ kg}$ | $\approx 8.988 \times 10^{13}\text{ J} \approx 2.50 \times 10^7\text{ kWh}$ ($\approx 15\,000$ barriles de petróleo) | `RE.pdf` diap. 71; Panel D.3 |
| **Defecto $\Delta m$ Fisión $^{235}\text{U}$** | Defecto de masa $\Delta m \approx 0.217\text{ u}$ ($\bar{\nu} \approx 2.44$ neutrones) | $\Delta E = \Delta m\,c^2 \approx 202.5\text{ MeV}$ por fisión | `RE.pdf` diap. 72; Panel D.3 |
| **Verificaciones modernas** | Captura neutrónica + rayo $\gamma$ (Rainville, 2005); masas hadrónicas QCD (Dürr et al., 2008) | Error máximo $< 0.00004\%$ en $\Delta m\,c^2 = E_\gamma$ | `RE.pdf` diap. 75 |

### 5.5 Impacto de la Relatividad Especial en la física general (`RE.pdf`, diaps. 69–77; Tab D.3)

1. **Unificación de masa, energía y luz ($E_0 = mc^2$, $E = pc$):** La masa ya no es una sustancia independiente que se conserva por sí sola; es una medida del contenido energético en reposo ($m = E_0/c^2$). Un cuerpo caliente tiene ligeramente más masa (inercia) que uno frío, y un átomo ligado pesa menos que sus constituyentes libres.
2. **Física nuclear y astrofísica ($\Delta E = \Delta m\,c^2$):** Explica tanto la **fisión nuclear** (división de núcleos pesados como el uranio) como la **fusión nuclear** (cadena protón–protón en el Sol y las estrellas, convirtiendo $\sim 0.7\%$ de masa en radiación). *(Nota de verificación: en `RE.pdf` diap. 72 el texto trata fisión de uranio pero la figura muestra fusión D–T; el Panel D.3 distingue ambos procesos correctamente).*
3. **Geometría del espacio-tiempo 4D y Relatividad General (1908–1916):** La unificación de Minkowski (1908) en un espacio-tiempo de 4 dimensiones fue la base indispensable para que Einstein formulara y completara en **1915–1916** la **Teoría General de la Relatividad**, donde la gravedad es la curvatura del espacio-tiempo.
4. **Mecánica cuántica relativista y antimateria (1928–1932):** Al combinar la relación relativista $E^2 = (pc)^2 + (mc^2)^2$ con la mecánica cuántica, Paul Dirac (1928) dedujo naturalmente el **espín** del electrón y predijo la **antimateria** (el positrón $e^+$, confirmado por Anderson en 1932), dando origen a la Teoría Cuántica de Campos, la física de aceleradores (CERN) y aplicaciones médicas como la tomografía **PET**.

> **🎯 Clave EV01 (Panel D):** Concentra el cierre más potente para el **Criterio 1** (dilatación, contracción, evidencia experimental real y $E = mc^2$) y el **Criterio 2** (impacto transformador en la física moderna).

---

## 6. Validación Numérica y Checklist Final para `EV01.pdf`

### Validación independiente del motor físico
El motor `js/physics/lorentz.js` y el script `python/validation/lorentz_validation.py` (ejecutado y verificado en WSL con `python3`, código de salida `0`) confirman:
- Consistencia exacta de $\gamma(\beta)$, transformaciones directas e inversas $K \leftrightarrow K'$, e invarianza de $\Delta s^2$.
- Invarianza de la velocidad de la luz bajo composición de velocidades ($u = c \implies u' = c$).
- Valores experimentales de Ives–Stilwell ($\beta = 0.005$), muón cósmico ($\beta = 0.998$), muón CERN ($\beta = 0.9994$) e invariante dinámico $E^2 - (pc)^2 = E_0^2$.

### Checklist rápido antes de grabar y entregar (`EV01.pdf` — 16 pts)
- [ ] **Criterio 1 — Dominio y Rigor (4 pts):** Enunciar correctamente ambos postulados, explicar simultaneidad ($t_P < t_Q$), composición ($u < c$), invarianza de $\Delta s^2$ y causalidad, dilatación/contracción + 4 pruebas experimentales, y $E = \gamma mc^2$ / $E^2 - (pc)^2 = (mc^2)^2$ (cuidando unidades: $pc$ en MeV/J, distancias del vagón en s-luz).
- [ ] **Criterio 2 — Contexto Histórico y Epistemológico (4 pts):** Enmarcar el origen como **crisis del paradigma clásico** (Galileo/Newton vs. Maxwell, éter, Michelson–Morley 1887) y cerrar valorando el **impacto** (física nuclear, Relatividad General 1915–1916, Dirac 1928 y antimateria).
- [ ] **Criterio 3 — Síntesis y Estructura (4 pts):** Tiempo total **$\le 10$ minutos** (~7 min recomendados), con introducción, desarrollo conectado (`A → B → C → D`) y conclusión sin apuro.
- [ ] **Criterio 4 — Recursos Didácticos y Explicación Propia (4 pts):** Explicar en **palabras propias** sin leer mecánicamente, interactuando en vivo con los 4 paneles.
- [ ] **Entrega formal:** Subir el video a **OneDrive** y compartir el enlace en **Canvas** verificando **permiso de lectura**.
