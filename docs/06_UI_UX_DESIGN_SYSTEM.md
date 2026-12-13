# RECAP by HUAU | Diseño y experiencia

**Foundation 0.5 · 13/12/2026 · Alcance funcional consolidado; arquitectura candidata con evidencia local. No autorización de lanzamiento.**

## Identidad
SVG originales en reference; lima oficial #AAFF00, negro/blanco. Propuesta de superficies #FFFFFF y #101114, grises neutrales, verde reservado a acciones y evolución; sobre lima texto negro, no blanco. No inventar otro isotipo, no volver al marco ni a la pelota decorativa. Marca limpia, tecnología deportiva. Tipografía sans geométrica legible, autoalojada, elegir familia y licencia antes de aprobar; no depender de Google Fonts remoto. Numéricos tabulares. RECAP logo como SVG, no recreado con fuente.

## Principios
Mobile first 360–430 px, desktop adaptable; una navegación, una jerarquía, sin duplicar encabezados. Targets táctiles 44px propuestos, contraste WCAG AA como objetivo, foco visible y estados no dependientes solo del color. No pantallas de admin heredadas en usuario. Evitar animaciones costosas, respetar reduced motion. Interfaces ES, strings externalizados para EN. No usar verde para comunicar exclusivamente éxito ni rojo como único indicador de error.

## Pantallas a diseñar antes de código
| Pantalla | Jerarquía y componentes |
|---|---|
| Landing | hero con logo, propuesta, CTA, explicación de tres indicadores, confianza y limitaciones, pie legal |
| Onboarding | formulario corto, progreso, confirmación de correo y estado beta |
| Perfil propio | nombre/foto opcional, selector modalidad, rating dominante y delta, confianza/RED secundarios, historial reciente, Registrar |
| Perfil ajeno | mismo sistema de métricas visibles, sin controles propios ni PII |
| Jugadores | búsqueda, filtros mínimos, resultados con nombre/ciudad/estado permitido, cursor |
| Partidos | pendientes prioritarios, pestaña historial, tarjetas compactas con marcador y estado |
| Registrar | wizard modalidad → jugadores → formato/fecha → marcador → revisión, acción fija accesible |
| Detalle | equipos y juegos, aprobaciones permitidas, CTA confirmar/rechazar, estado procesamiento |
| Configuración | cuenta, privacidad, idioma, ayuda, soporte, legales, cierre/baja; sin preferencias de push |
| Admin | dashboard agregado, jugadores, partidos, motor, infraestructura y auditoría; separado visualmente |

## Estados y componentes
Button primario lima/negro, secundario neutral, destructivo explícito; cards sin bordes decorativos excesivos; PlayerRow, MatchRow, ScoreInput, ModeSwitch, Metric, StatusChip, EmptyState, Skeleton, ErrorBanner, ConfirmDialog, BottomNav. Provisional: “Calculando nivel · 3 de 5 partidos”; no 3.500 de relleno. En procesamiento: “Resultado confirmado; calculando actualización”; no delta ficticio. Confianza: nota de evidencia experimental; RED: alcance de conexiones, no nivel; tooltips y página de metodología. Usar valores ficticios etiquetados solo en diseño. Error no borra borrador ni requiere reload global. Accesibilidad de inputs de marcador, mensajes con aria-live y teclado.

## Referencias por auditar (no diseños copiados)
DUPR: registro, confirmación y perfil; Strava: historial y hábito; UTR: información competitiva; Playtomic: navegación/flujo; WHOOP: jerarquía de números. Auditoría visual y capturas de versiones actuales pendiente; no afirmar haberla hecho. Crear wireframes móvil/desktop, estados vacíos/error y prototipo de los tres recorridos principales antes de aprobar G2. Validar en 360 px y teclado; no exigir dark mode en MVP hasta decidirlo.


## Decisiones de diseño delegadas (no auditoría de apps actuales)
Tema inicial oscuro #101114, superficies #1D1F22, texto #FFFFFF, secundarios #B9B9B9, acento #AAFF00 oficial con texto negro. Fuente candidata Montserrat autoalojada (licencia y subset a comprobar; reutilizar experiencia HUAU), system fallback, números tabulares. Una barra inferior fija con safe area, 4 destinos, header con campana y engranaje. Perfil propio muestra banners compactos de pendientes/rechazo/vencimiento solo si hay información; el estado de confirmación no depende solo de color. Selector modalidad para rating e historial; RED único nacional con etiqueta clara; confidence singles no inventar valor si pendiente. Landing primer viewport CTA registrar/iniciar sesión y scroll explicativo. Desktop adapta contenido y mantiene destinos. No incluir gráficos pesados: SVG simple con puntos acotados; no hacer fetch de históricos completos. Crear prototipo HTML/wireframes no productivos antes de G2; referencias visuales actuales y QA accesibilidad siguen pendientes.


## Actualización 0.5
Prototipo HTML navegable autocontenido en prototype/index.html con marca real y fixtures. Smoke Chromium verde; no aprobación visual definitiva ni auditoría de referencias. Ver 15.
