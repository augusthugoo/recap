# RECAP | Informe de ingeniería 0.2 (laboratorio local)

12/12/2026. Código de investigación, no aplicación. Fuentes: ZIP v30 intacto, contrato histórico 04/11, Foundation 0.1 y conversación actual.

## Auditoría y equivalencia
M4 actualiza covarianza densa por rank-one y medias solo de participantes. Si bloques eran exactamente independientes, `ph` fuera de los bloques participantes vale cero. Por lo tanto fusionar solamente componentes involucrados conserva covarianzas cruzadas cero antes del encuentro y permite que surjan después. No separar por geografía, ni eliminar correlaciones pequeñas. Peor caso todo conectado. El kernel chunk conserva la operación simétrica y evita temporales N×N; optimización no modifica parámetros. Se probó en seis escenarios de 60 jugadores, 220 partidos cada uno (primera mitad dentro de grupos, segunda cruces; cuatro formatos, BO3, orígenes), 3 ruidos × 2 modos. Se compararon mu/cov y counts tras cada paso, deltas de bloques vs oracle. Todos error máximo 0.0. Copia checkpoint tras 150 eventos; replay omite índice 170; igualdad exacta de mu/cov/counts vs replay íntegro. Esto no prueba persistencia, crash ni confianza/RED en replay. 13/13 tests originales RED PASS. Inference joblib smoke correcto con features sintéticas; no prueba calibración.

## Benchmark kernel denso (1 modelo, 8 muestras por población)
| N | Mediana ms | Máximo ms | Matriz MB decimal |
|---:|---:|---:|---:|
| 100 | 0.042 | 0.560 | 0.08 |
| 500 | 0.459 | 0.953 | 2.00 |
| 1000 | 1.501 | 1.835 | 8.00 |
| 5000 | 30.902 | 36.267 | 200.00 |
| 10000 | 232.468 | 249.586 | 800.00 |

Python 3.13.5, NumPy 2.3.5, OPENBLAS_NUM_THREADS=1; matriz sintética densa precalentada (off-diagonal 1e-5), no temporada completa. No incluye 3 modelos, features, RED, I/O, auth, snapshots, red ni coste cloud. Muestra pequeña: no inferir p95 confiable. Peak RSS acumulado en JSON, no por modelo. A 10k el peor caso de 6 matrices es 4.8 GB. Workers/Durable Objects tienen 128 MB, no sirve un Worker denso de 5k. Separar runtime Python de web, elegir servicio/contenedor tras coste/benchmark. Los bloques ayudan al inicio pero no garantizan escalabilidad cuando la red conecta.

## Laboratorio SQL local
SQLite en memoria con fixtures sintéticos 1k/10k/100k filas por tabla. Perfil por PK, búsqueda prefijo por índice cubriente, historial por keyset PK compuesto. No SCAN total ni TEMP B-TREE en 9 planes. VM instructions son indicador local, NO filas D1 ni coste remoto.

| N | perfil | búsqueda | historial |
|---:|---:|---:|---:|
| 1000 | 36 | 144 | 223 |
| 10000 | 36 | 144 | 223 |
| 100000 | 36 | 144 | 223 |

## Hallazgo sobre confianza y RED
`one_world` original actualiza principal/fast/medium y features de confianza solo en dobles; singles tiene un único filtro. No hay evidencia de calibración singles equivalente. El resultado de smoke no cierra este gap. RED recibe historial mixto, país activo y topología; propuesta usar un solo RED por jugador y país. `build_history` usa últimos 20 residuos, últimos 5 y correlación máxima con compañeros; no confundir con historial entero. Fechas de juego retrospectivas y orden de confirmación separado requieren test del máximo de fechas.

## Gates
G0 consolidado producto; G1 parcial (equivalencia kernel local, SQL plan, RED invariantes). Falta runtime real, serialización, restore/crash, equivalencia amplia, RED coste, features completas, confianza singles, D1 métricas. G2 pendiente prototipo/auditoría visual. G3 pendiente cumplimiento, seguridad, e2e y coste. Ningún gasto ni cambio en HUAU. Ver 11 para decisiones agrupadas.

## Reproducción
Extraer ZIP original `reference/PULSE_BY_HUAU_1_0_BETA_INTEGRADA_v30.zip` en carpeta temporal; instalar dependencias del original en entorno aislado y ejecutar `OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 python lab/bench.py /ruta/PULSE_Cierre_Integral_v30 lab/bench_results.json`; `python lab/sql_probe.py lab/sql_results.json`; `python /ruta/PULSE_Cierre_Integral_v30/src/test_cierre_v30.py`. Nunca deserializar joblib no confiable. El benchmark 10k necesita ~1 GB RSS; no ejecutar en Mac limitado sin ajustar población. Código de investigación, no despliegue.
