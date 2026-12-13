# PULSE by HUAU — Cierre integrado 1.0 Beta, RED v3.0

**Fecha:** 5 de noviembre de 2026. **Naturaleza:** investigación sintética reproducible. **Estado aprobado:** candidato para **beta privada supervisada / modo sombra**, sin ranking nacional público. No se modificó HUAU productivo.

## 1. Decisión resumida

**Congelar tres componentes candidatos para un piloto controlado:** Rating **M4** (misma fórmula v1.5–v2.8), Confiabilidad **1.0 RC/v2.5** (misma calibración) y PULSE RED **v3.0** (nuevo módulo de estructura de la red). No tocamos M4 ni la Confiabilidad para que coincidan artificialmente con niveles asignados por un simulador. La integración ha ejecutado partidos y devuelto los tres indicadores; la validación estadística con partidos reales y la persistencia de producción siguen pendientes.

**Tres interpretaciones distintas:**
- **Rating:** rendimiento demostrado en marcadores reales frente a la expectativa. El resultado cambia rating según sorpresa, no según ciudades, PULSE RED o prestigio del rival.
- **Confiabilidad 0–100:** riesgo sintético calibrado de error de más de **±0,35** en el rating **relativo al entorno**; NO es una garantía universal ni significa que el jugador tiene ese porcentaje de calidad. Solo se muestra desde el quinto partido confirmado. M4 emplea incertidumbre matemática interna para el tamaño del ajuste, no multiplica por el porcentaje mostrado.
- **PULSE RED 1–10:** amplitud **y calidad independiente** de la evidencia de conexiones de juego de ese participante con la población nacional activa. Puede variar sin jugar. RED alta no significa *habilidad* alta. RED mide comparabilidad nacional, no modifica Rating ni Confiabilidad.

## 2. RED v3.0: qué calcula exactamente

Se toma el grafo de partidos confirmados en los últimos **365 días**; la población de referencia de un país son jugadores con **al menos dos partidos confirmados** en esa ventana, criterio operativo heredado de v1.6. Las cuentas registradas sin actividad no entran al denominador. La nota se normaliza respecto a la población activa nacional, sin usar el nombre de la ciudad o club para inferir módulos. Los módulos se detectan mediante Louvain sobre un grafo de coparticipación, con peso máximo **3 por par de jugadores** en la detección, para que ocho repeticiones del mismo encuentro no fusionen artificialmente dos clubes.

**Componentes:**

1. **Diversidad propia (D):** diversidad efectiva de personas y alineaciones según concentración de Simpson (100 partidos con el mismo cuarteto no equivalen a 100 conexiones independientes).
2. **Calidad vecinal (V):** puntuación estructural de los oponentes, calculada **excluyendo encuentros con el propio jugador** para limitar auto-inflación circular; está condicionada a que el jugador tenga diversidad propia.
3. **Alcance nacional robusto (A):** suma de población de cada módulo nacional, descontada por la fortaleza de las conexiones independientes y por cada salto entre módulos. La fortaleza de un puente depende de número de cruces, **identidades distintas de jugadores-puente a ambos lados**, diversidad interna de esos jugadores y densidad de cruce relativa al tamaño de ambos grupos. No se importa directamente el valor RED de un rival; se examinan las conexiones que lo originan.
4. **Exposición personal:** un jugador participante recibe parte del alcance del puente según los distintos oponentes externos y partidos; uno que no cruzó recibe un alcance reducido a través de varios contactos internos con personas-puente. La mera existencia de un camino entre módulos no otorga alcance completo a todos sus miembros.

La nota beta usa parámetros congelados:

- `weighted_reach = 0.26 * reach_directo_legacy + 0.74 * A`.
- `raw = 1 + 9 * (0.33 * D + 0.23 * V + 0.44 * weighted_reach)`.
- `cap = 1 + 9 * (0.18 + 0.82 * A)`; `RED = clamp(1, 10, min(raw, cap))`.
- El algoritmo de puentes contiene coeficientes adicionales explícitos en `src/red_graph_v30.py`; no son leyes de pickleball ni pesos certificados por mediciones externas.

**Propiedad fundamental:** RED puede bajar cuando aparecen nuevos participantes activos en el país aunque el jugador no dispute ningún partido, y puede aumentar cuando se fortalecen puentes entre comunidades. Resultados y goleadas **no** afectan RED.

**Limitación de segmentación:** al reconstruir módulos dinámicamente, en casos de pequeños subgrupos cerrados, ocho partidos nuevos pueden hacer cambiar su partición y mover ligeramente la RED de miembros que no jugaron. Esto requiere estabilización adicional del detector antes de una implementación nacional en vivo; no altera las tres reglas conceptuales.

## 3. Prueba de red de 50 frente a red de 500, con el mismo denominador

Se usaron dos configuraciones de **550 participantes activos** (mismos diez grupos de 50 más el grupo local), con seis semillas iniciales **31–36**, seis de control **41–46**, cada una con igual calendario interno antes de añadir puentes. Se comparó jugar contra **50 aislados** y jugar contra 50 referentes de una **red de 500** ya bien conectada entre sus diez subcomunidades.

Aumento medio de RED del referente local tras agregar encuentros (6 semillas de desarrollo; control independiente confirmó el orden):

| Puentes nuevos | Rival de 50 aislados | Rival de red de 500 |
|---|---:|---:|
| 1 partido | +0,001 | +0,004 |
| 8 partidos repetidos entre cuatro personas | +0,042 | +0,165 |
| 8 partidos variados entre referentes | **+0,097** | **+0,379** |
| 24 partidos variados entre referentes | **+0,671** | **+1,175** |

La comparación contra un país de solo 100 jugadores produciría números absolutos no comparables, por lo que se mantuvo fijo el denominador en 550. Se ejecutaron **13 invariantes de red**, todas superadas en ambas muestras de seis semillas. Adicionalmente, se aprobaron **13 pruebas de regresión funcional**. Las pruebas no certifican que los pesos 0.33/0.23/0.44 sean óptimos.

## 4. Simulación de Uruguay: la distribución solicitada

Se conservaron los cinco entornos ficticios: **Pickleball City 50** (35 principiantes, 10 intermedios, 5 avanzados), **Horneros 20** (15 principiantes, 5 intermedios), **Plaza Sorín 5 integrantes propios** más seis compartidos de City, **Autor 4 en Punta del Este 30** (23 principiantes, 7 intermedios), **Carmelo 50** (20 principiantes, 20 intermedios, 10 avanzados fuertes). Son **155 personas únicas por temporada**, no 155 cuentas más las compartidas. La simulación mantiene pocos integrantes que alternan City/Horneros/Sorín y Carmelo ligado esencialmente a partidos de avanzados con City. Algunos miembros compartidos juegan con frecuencia elevada: no confundir **número de personas puente** con **número de partidos que incluyen una persona compartida**.

Se reanalizaron **tres temporadas archivadas** con **5.971 encuentros confirmados** sin cambiar historial, rating o Confiabilidad y se simularon **tres temporadas nuevas** con **5.988 confirmados**, total **11.959 partidos confirmados** en **seis mundos sintéticos**. Se generaron **600 partidos futuros nuevos** sin aplicarlos al Rating: M4 obtuvo **75,0% de exactitud**, **Brier 0,1604**. Es un promedio dependiente de la distribución de niveles ficticios, no una certificación de DUPR.

Promedio de RED en las **tres temporadas nuevas**:

| Comunidad | RED anterior v2.2 | RED nueva v3.0 |
|---|---:|---:|
| Pickleball City | 9,51 | **7,29** |
| Horneros | 8,92 | **7,37** |
| Plaza Sorín | 8,01 | **7,30** |
| Autor 4, Punta del Este | 8,46 | **5,77** |
| Carmelo | 8,55 | **5,98** |

Esto refleja una comunidad Montevideo más conectada entre sí, mientras Punta y Carmelo tienen menos puentes nacionales. En el archivo histórico, **120 de 150 perfiles de Carmelo** (40 por temporada) nunca hicieron un encuentro inter-módulo; 95 de esos 120 aparecían con RED≥8 en v2.2. Con v3.0 **ninguno** de esos 120 supera 8. No se tocó su rating.

### Personas ficticias concretas (temporada archivada)

| Jugador | Club | Dobles | Rating | Conf. | RED v2.2 → v3.0 |
|---|---|---:|---:|---:|---:|
| Delfina Sosa | Horneros | 135 | 3,784 | 87% | 9,59 → **7,14** |
| Renata Cabrera | Carmelo | 34 | 4,075 | 89% | 9,26 → **6,13** |
| Joaquín Moreira | Carmelo | 10 | 3,783 | 82% | 8,16 → **5,63** |
| Josefina Roldán | Sorín | 101 | 3,941 | 89% | 6,64 → **6,19** |
| Belén Ramos | City | 94 | 5,449 | 41% | 9,65 → **7,23** |

Todos los nombres, resultados y talentos de referencia son ficticios. RED 6,13 para Renata no dice que sea un jugador débil: indica que su rating sigue poco contrastado nacionalmente. Su nivel asignado de 5,08 no puede imponerse manualmente al motor: se debe observar su rendimiento.

### Errores y lo que todavía no sabemos

En las **tres temporadas nuevas**, entre 458 jugadores-snapshot con al menos cinco dobles, **273** alcanzaron Confiabilidad≥80 y RED≥6, pero la precisión media ficticia **no fue consistentemente mejor** que la del resto (MAE 0,270 frente a 0,267). Entre **132** con Confiabilidad≥80 y RED≥7, el error medio sí fue menor (0,238 frente a 0,281), aunque **12/132** seguían con error absoluto >0,5. Ningún jugador alcanzó RED≥8 en esas temporadas poco conectadas. Estas cifras son un aviso contra prometer que los umbrales provisionales de ranking son un certificado matemático. Además, el error absoluto ficticio contiene corrimientos de escala de comunidades todavía poco conectadas.

En 120 partidos futuros City–Carmelo de las nuevas temporadas, 41 tenían brecha entre ratings de pareja ≤0,15, pero City ganó **9/41 (22%)**, cuando PULSE esperaba alrededor de 49%. Es el problema real de comparar comunidades poco enlazadas, no evidencia automática de mala conducta o fraude.

### La prueba de que los puentes aportan información al Rating

Se conservaron los **mismos partidos futuros** City–Carmelo, y se agregaron antecedentes confirmados que M4 nunca vio antes:

| Partidos adicionales | Brier predictivo en los encuentros inicialmente considerados parejos |
|---|---:|
| Ninguno | 0,242 |
| 60 cruces entre un puñado de jugadores repetidos | 0,239 |
| 60 cruces entre jugadores variados | **0,215** |
| 240 cruces con rotación amplia | **0,192** |

Con 240 cruces diversos, RED promedio fue aproximadamente **9,05** en City y **9,13** en Carmelo. El Rating mejoró sus predicciones **sin cambiar la fórmula**; la Confiabilidad no se recalibró para favorecer este resultado. Los valores no garantizan igualdad perfecta entre dos ratings 4,0 de diferentes ciudades; indican que la escala se puede alinear gradualmente mediante encuentros.

## 5. Dictamen de producto

**Sí: PULSE 1.0 BETA INTEGRADA, congelada como candidato técnico de piloto privado**. Incluye una versión de cada una de las tres señales, pruebas con resultados y partidas a nivel individual y evaluación entre comunidades. Sirve para evaluar registro de encuentros reales en modo sombra, sin mostrar ranking público como oficial.

**No: rating nacional públicamente validado**. No contamos con datos externos para certificar los niveles absolutos, la Confiabilidad no identifica todas las mejoras abruptas, RED tiene sensibilidad a la detección de comunidades y los umbrales de ranking ≥80 Conf./≥6 RED quedan provisionales. La autorización de un ranking público será una decisión posterior de producto tras observar experiencias reales y asegurar operación (autenticación, verificaciones, inmutabilidad/auditoría de partidos, persistencia y recomputaciones).

**No más parcheo individual de jugadores ficticios:** se conserva el contrato funcional, y nuevas fallas se investigan sobre el cálculo esperado→observado y las conexiones efectivamente documentadas. El nivel ficticio solo permite auditar, no modificar manualmente la habilidad del jugador.

## 6. Reproducción y archivos

`README.md` y scripts `src/evaluar_v30.py`, `src/nuevas_temporadas_155.py`, `src/contrafactual_puentes_rating.py`, `src/test_cierre_v30.py`. Las salidas se encuentran en `results/`: 155 perfiles con nombres ficticios de seis temporadas, pruebas de 50/500, RED histórica/experimental, escenarios futuros reservados y trazas de código. Los archivos `reference/` incluyen el contrato original, los modelos históricos y el conjunto sintético archivado. Se conserva el artefacto `results/candidate_v25.joblib`, que **solo debe cargarse si proviene de este paquete confiable**.

No se ha intervenido HUAU productivo ni ningún jugador real.
