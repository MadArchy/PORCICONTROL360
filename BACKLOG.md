# Backlog de Desarrollo - PorciControl 360

## Estado del Proyecto
- **Fase 1 (Fundaciones y Maestros)**: Completado.
- **Fase 2 (Gestión de Lotes y Movimientos)**: Completado.
- **Fase 3 (Inventario y Alimentación)**: Completado.
- **Fase 4 (Sanidad y Bioseguridad)**: Completado.
- **Fase 5 (Desempeño y Costos)**: Completado.
- **Fase 6 (QR y Movilización Interna)**: Completado.
- **Fase 7 (Módulo Cooperativo)**: Completado.

---

## Próximos Sprints / Tareas (MVP Completado)

### [Fase 2] Gestión de Lotes y Movimientos (Mes 2)
- `[x]` Creación de entidades: `Lote`, `Animal` (individual), `Etapa productiva`, `Movimiento`, `Baja`.
- `[x]` Implementar reglas de saldo de animales dinámicas basadas en eventos confirmados.
- `[x]` Crear formularios responsivos de altas, bajas y traslados internos de lotes.
- `[x]` Desarrollar pantallas para listar lotes, crear lote, detalle de lote y baja de animales.
- `[x]` Actualizar indicadores del Dashboard (Total de animales, lotes activos, animales por etapa, mortalidad del periodo).

### [Fase 3] Control de Insumos y Alimentación (Mes 3)
- `[x]` Diseñar entidades de inventario: `Producto/Insumo`, `Compra`, `Entrada/Salida`, `Entrega de Alimento`, `Desperdicio`.
- `[x]` Lógica para descontar insumos automáticamente al registrar alimentación de un lote.
- `[x]` Calcular costo acumulado de alimento por lote productivo.
- `[x]` Alertas visuales de inventario bajo y vencimiento de insumos preventivos.

### [Fase 4] Sanidad, Bioseguridad y Retiro (Mes 4)
- `[x]` Entidades de tratamientos: `Tratamiento`, `Vacunación`, `Periodo de Retiro`, `Cuarentena`, `Visita Técnica`.
- `[x]` Implementar validador de periodo de retiro y bloqueo automático de movilización de lotes con retiros activos.
- `[x]` Listas de verificación digital de bioseguridad con evidencias fotográficas.

### [Fase 5] Desempeño Productivo y Costos (Mes 5)
- `[x]` Registro de pesajes y cálculo de ganancia diaria de peso (GDP) y conversión alimenticia.
- `[x]` Imputación de costos directos e indirectos por lote y granja.
- `[x]` Reportes comparativos de rentabilidad y proyección de venta.

### [Fase 6] Trazabilidad QR y Guías de Movilización (Mes 6)
- `[x]` Generador y escáner de códigos QR para lotes, corrales y animales.
- `[x]` Vistas públicas reducidas para escaneo de QR (seguridad de datos).
- `[x]` Registro documental de Guías Sanitarias de Movilización Interna (GSMI).

### [Fase 7] Módulo Cooperativo y Operaciones Conjuntas (Mes 9-10)
- `[x]` Tablero de control consolidado para cooperativa.
- `[x]` Compras conjuntas y planeación de oferta comercial porcina.
- `[x]` Liquidación por productor.
