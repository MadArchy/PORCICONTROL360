// Client-Side Mock Database Layer utilizing localStorage for complete self-contained web operation
export interface User {
  id: number;
  email: string;
  nombre: string;
  rol: string;
  cooperative_id: number | null;
  farm_id: number | null;
  activo: boolean;
}

export interface Cooperative {
  id: number;
  nombre: string;
  nit: string;
  contacto: string | null;
}

export interface Farm {
  id: number;
  nombre: string;
  rspp: string;
  ubicacion: string | null;
  cooperative_id: number | null;
  productor_id: number;
}

export interface Corral {
  id: number;
  codigo: string;
  capacidad: number;
  farm_id: number;
}

export interface Batch {
  id: number;
  codigo: string;
  granja_id: number;
  corral_id: number;
  fase_actual: string; // LECHONES, PRECEBO, LEVANTE, CEBA, REPRODUCTORES, GESTACION, MATERNIDAD
  fecha_inicio: string;
  peso_inicial: number | null;
  estado: string; // ACTIVO, CERRADO, ANULADO
  saldo_actual?: number; // Calculated dynamically
  costo_acumulado_alimento?: number; // Calculated dynamically
  retiro_activo?: boolean; // Calculated dynamically
  dias_retiro_restantes?: number; // Calculated dynamically
}

export interface LotMovement {
  id: number;
  batch_id: number;
  tipo: string; // INGRESO, TRASLADO, SALIDA, BAJA
  cantidad: number;
  peso_promedio: number | null;
  corral_origen_id: number | null;
  corral_destino_id: number | null;
  motivo: string | null; // Muerte, Venta, Enfermedad, etc.
  fecha: string;
  usuario_id: number;
  usuario_nombre?: string;
  observaciones: string | null;
}

export interface Animal {
  id: number;
  codigo: string; // Tatuaje / Chapeta
  lote_id: number | null;
  granja_id: number;
  sexo: string; // MACHO, HEMBRA
  raza: string | null;
  es_reproductor: boolean;
  estado: string; // ACTIVO, DEBAJA, VENDIDO
  fecha_ingreso: string;
}

export interface AnimalMovement {
  id: number;
  animal_id: number;
  tipo: string; // INGRESO, TRASLADO_CORRAL, TRASLADO_LOTE, BAJA
  corral_origen_id: number | null;
  corral_destino_id: number | null;
  lote_origen_id: number | null;
  lote_destino_id: number | null;
  fecha: string;
  motivo: string | null;
  observaciones: string | null;
}

export interface Product {
  id: number;
  nombre: string;
  categoria: string; // CONCENTRADO, MATERIA_PRIMA, MEDICAMENTO, VACUNA, DESINFECTANTE, BIOSEGURIDAD, EMPAQUE, OTRO
  unidad_medida: string; // kg, g, ml, unidad
  stock_minimo: number;
}

export interface Provider {
  id: number;
  nombre: string;
  nit: string;
  contacto: string | null;
}

export interface InventoryBatch {
  id: number;
  product_id: number;
  provider_id: number;
  numero_lote: string;
  cantidad_inicial: number;
  cantidad_actual: number;
  costo_unitario: number;
  fecha_vencimiento: string;
  fecha_ingreso: string;
  product_nombre?: string;
  provider_nombre?: string;
}

export interface FeedDelivery {
  id: number;
  batch_id: number;
  inventory_batch_id: number;
  cantidad: number;
  costo_total: number;
  fecha: string;
  usuario_id: number;
  usuario_nombre?: string;
  observaciones: string | null;
}

export interface Treatment {
  id: number;
  batch_id: number | null;
  animal_id: number | null;
  product_id: number;
  dosis: string;
  fecha_inicio: string;
  periodo_retiro_dias: number;
  fecha_vencimiento_retiro: string;
  veterinario_id: number | null;
  estado: string; // ACTIVO, COMPLETADO, RECHAZADO
  observaciones: string | null;
  product_nombre?: string;
  batch_codigo?: string;
  veterinario_nombre?: string;
}

export interface BiosecurityCheck {
  id: number;
  farm_id: number;
  fecha: string;
  responsable_id: number;
  aprobado: boolean;
  observaciones: string | null;
  evidencia_doc_url: string | null;
  responsable_nombre?: string;
}

export interface VeterinaryVisit {
  id: number;
  farm_id: number;
  fecha: string;
  veterinario_id: number;
  diagnostico: string;
  recomendaciones: string | null;
  acta_firmada_url: string | null;
  veterinario_nombre?: string;
}

export interface WeighingLog {
  id: number;
  batch_id: number | null;
  animal_id: number | null;
  fecha: string;
  peso_promedio: number;
  cantidad_pesada: number;
  observaciones: string | null;
  batch_codigo?: string;
}

export interface OverheadCost {
  id: number;
  farm_id: number;
  concepto: string; // MANO_DE_OBRA, SERVICIOS, ARRIENDO, OTROS
  monto: number;
  tipo: string; // MENSUAL, UNICO
  fecha: string;
  observaciones: string | null;
}

export interface QRReadLog {
  id: number;
  token_leido: string;
  tipo_entidad: string; // LOTE, CORRAL
  fecha_hora: string;
  usuario_id: number;
  usuario_nombre?: string;
}

export interface CooperativeOrder {
  id: number;
  product_id: number;
  cantidad_total: number;
  estado: string; // SOLICITANDO, CONSOLIDADO, COMPRADO, ENTREGADO
  fecha_creacion: string;
  product_nombre?: string;
}

export interface ProductRequest {
  id: number;
  cooperative_order_id: number;
  productor_id: number;
  cantidad: number;
  estado: string; // PENDIENTE, APROBADO, RECHAZADO
  productor_nombre?: string;
}

export interface EquipmentReservation {
  id: number;
  farm_id: number;
  herramienta: string; // ECOGRAFO, TERMO_INSEMINACION, BASCULA_MOVIL, REMOLQUE
  fecha_inicio: string;
  fecha_fin: string;
  estado: string; // RESERVADO, COMPLETADO, CANCELADO
  farm_nombre?: string;
}

export interface ConsolidatedShipment {
  id: number;
  fecha_despacho: string;
  cantidad_animales: number;
  planta_beneficio: string;
  camiones_requeridos: number;
  estado: string; // PLANIFICADO, EN_TRANSITO, COMPLETADO
}

export interface AuditLog {
  id: number;
  user_id: number | null;
  user_nombre: string;
  accion: string;
  entidad: string;
  entidad_id: number | null;
  valores_anteriores: any;
  valores_nuevos: any;
  fecha_hora: string;
}

// Initial Seeds
const seedCooperatives: Cooperative[] = [
  { id: 1, nombre: 'Cooperativa Porcícola del Norte', nit: '900.123.456-7', contacto: 'contacto@coopporcicola.com' }
];

const seedUsers: User[] = [
  { id: 1, email: 'admin@porcicontrol.com', nombre: 'Carlos Ortega (Admin)', rol: 'ADMIN_COOPERATIVA', cooperative_id: 1, farm_id: null, activo: true },
  { id: 2, email: 'productor@porcicontrol.com', nombre: 'Juan Valenzuela (Productor)', rol: 'PRODUCTOR', cooperative_id: 1, farm_id: null, activo: true },
  { id: 3, email: 'operario@porcicontrol.com', nombre: 'Pedro Gomez (Operario)', rol: 'OPERARIO', cooperative_id: 1, farm_id: 1, activo: true },
  { id: 4, email: 'veterinario@porcicontrol.com', nombre: 'Dra. Maria Rojas (Veterinaria)', rol: 'VETERINARIO', cooperative_id: 1, farm_id: 1, activo: true },
  { id: 5, email: 'bodega@porcicontrol.com', nombre: 'Andres Mendoza (Bodeguero)', rol: 'BODEGA', cooperative_id: 1, farm_id: 1, activo: true }
];

const seedFarms: Farm[] = [
  { id: 1, nombre: 'Granja El Porvenir', rspp: 'RSPP-54321', ubicacion: 'Pamplona, Norte de Santander', cooperative_id: 1, productor_id: 2 }
];

const seedCorrals: Corral[] = [
  { id: 1, codigo: 'C-01 Maternidad', capacidad: 30, farm_id: 1 },
  { id: 2, codigo: 'C-02 Precebo', capacidad: 80, farm_id: 1 },
  { id: 3, codigo: 'C-03 Levante', capacidad: 120, farm_id: 1 }
];

const seedBatches: Batch[] = [
  { id: 1, codigo: 'LOTE-2026-001', granja_id: 1, corral_id: 2, fase_actual: 'PRECEBO', fecha_inicio: '2026-06-01', peso_inicial: 15, estado: 'ACTIVO' }
];

const seedLotMovements: LotMovement[] = [
  { id: 1, batch_id: 1, tipo: 'INGRESO', cantidad: 50, peso_promedio: 15, corral_origen_id: null, corral_destino_id: 2, motivo: 'Inicio de lote', fecha: '2026-06-01', usuario_id: 2, observaciones: 'Lote inicial' },
  { id: 2, batch_id: 1, tipo: 'BAJA', cantidad: 2, peso_promedio: 22, corral_origen_id: 2, corral_destino_id: null, motivo: 'Muerte', fecha: '2026-06-15', usuario_id: 3, observaciones: 'Muerte por síndrome respiratorio' }
];

const seedAnimals: Animal[] = [
  { id: 1, codigo: 'MA-F1-001', lote_id: null, granja_id: 1, sexo: 'HEMBRA', raza: 'Landrace', es_reproductor: true, estado: 'ACTIVO', fecha_ingreso: '2026-01-01' },
  { id: 2, codigo: 'MA-F1-002', lote_id: null, granja_id: 1, sexo: 'MACHO', raza: 'Duroc', es_reproductor: true, estado: 'ACTIVO', fecha_ingreso: '2026-01-01' }
];

const seedAnimalMovements: AnimalMovement[] = [
  { id: 1, animal_id: 1, tipo: 'INGRESO', corral_origen_id: null, corral_destino_id: 1, lote_origen_id: null, lote_destino_id: null, fecha: '2026-01-01', motivo: 'Ingreso inicial', observaciones: 'Hembra reproductora' },
  { id: 2, animal_id: 2, tipo: 'INGRESO', corral_origen_id: null, corral_destino_id: 1, lote_origen_id: null, lote_destino_id: null, fecha: '2026-01-01', motivo: 'Ingreso inicial', observaciones: 'Macho reproductor' }
];

const seedProducts: Product[] = [
  { id: 1, nombre: 'Concentrado Preiniciador', categoria: 'CONCENTRADO', unidad_medida: 'kg', stock_minimo: 100 },
  { id: 2, nombre: 'Concentrado Iniciación', categoria: 'CONCENTRADO', unidad_medida: 'kg', stock_minimo: 200 },
  { id: 3, nombre: 'Amoxicilina 50%', categoria: 'MEDICAMENTO', unidad_medida: 'g', stock_minimo: 50 }
];

const seedProviders: Provider[] = [
  { id: 1, nombre: 'Soya Nutrición Animal S.A.S.', nit: '890.900.555-1', contacto: 'ventas@soya.com' },
  { id: 2, nombre: 'Veterinaria El Porcicultor', nit: '900.800.777-2', contacto: 'contacto@porcicultor.com' }
];

const seedInventoryBatches: InventoryBatch[] = [
  { id: 1, product_id: 1, provider_id: 1, numero_lote: 'L-SOYA-001', cantidad_inicial: 300, cantidad_actual: 250, costo_unitario: 4500, fecha_vencimiento: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], fecha_ingreso: '2026-06-01' },
  { id: 2, product_id: 2, provider_id: 1, numero_lote: 'L-SOYA-002', cantidad_inicial: 100, cantidad_actual: 30, costo_unitario: 4200, fecha_vencimiento: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], fecha_ingreso: '2026-06-01' }
];

const seedFeedDeliveries: FeedDelivery[] = [
  { id: 1, batch_id: 1, inventory_batch_id: 1, cantidad: 50, costo_total: 225000, fecha: '2026-06-10', usuario_id: 3, observaciones: null }
];

const seedTreatments: Treatment[] = [
  { id: 1, batch_id: 1, animal_id: null, product_id: 3, dosis: '5g por animal en el agua de bebida', fecha_inicio: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], periodo_retiro_dias: 7, fecha_vencimiento_retiro: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], veterinario_id: 4, estado: 'ACTIVO', observaciones: 'Lote presenta tos seca.' }
];

const seedBiosecurity: BiosecurityCheck[] = [
  { id: 1, farm_id: 1, fecha: '2026-07-01', responsable_id: 3, aprobado: true, observaciones: 'Ingreso peatonal sanitizado, control de plagas activo.', evidencia_doc_url: null }
];

const seedVisits: VeterinaryVisit[] = [
  { id: 1, farm_id: 1, fecha: '2026-06-28', veterinario_id: 4, diagnostico: 'Estado general óptimo. Plan de vacunación de maternidad al día.', recomendaciones: 'Reforzar desinfección en área de levante.', acta_firmada_url: null }
];

const seedWeighings: WeighingLog[] = [
  { id: 1, batch_id: 1, animal_id: null, fecha: '2026-06-01', peso_promedio: 15, cantidad_pesada: 50, observaciones: 'Peso promedio al ingreso' },
  { id: 2, batch_id: 1, animal_id: null, fecha: '2026-06-15', peso_promedio: 26, cantidad_pesada: 10, observaciones: 'Pesaje control quincenal' },
  { id: 3, batch_id: 1, animal_id: null, fecha: '2026-06-30', peso_promedio: 39, cantidad_pesada: 12, observaciones: 'Pesaje fin de mes' }
];

const seedOverheads: OverheadCost[] = [
  { id: 1, farm_id: 1, concepto: 'MANO_DE_OBRA', monto: 1200000, tipo: 'MENSUAL', fecha: '2026-06-30', observaciones: 'Operario de planta' },
  { id: 2, farm_id: 1, concepto: 'SERVICIOS', monto: 250000, tipo: 'MENSUAL', fecha: '2026-06-30', observaciones: 'Luz y Agua' }
];

const seedQrLogs: QRReadLog[] = [
  { id: 1, token_leido: 'LOTE-2026-001', tipo_entidad: 'LOTE', fecha_hora: '2026-07-03 14:30:15', usuario_id: 3 }
];

const seedCooperativeOrders: CooperativeOrder[] = [
  { id: 1, product_id: 1, cantidad_total: 1500, estado: 'SOLICITANDO', fecha_creacion: '2026-07-01' }
];

const seedProductRequests: ProductRequest[] = [
  { id: 1, cooperative_order_id: 1, productor_id: 2, cantidad: 1000, estado: 'PENDIENTE' }
];

const seedReservations: EquipmentReservation[] = [
  { id: 1, farm_id: 1, herramienta: 'ECOGRAFO', fecha_inicio: '2026-07-10', fecha_fin: '2026-07-12', estado: 'RESERVADO' }
];

const seedShipments: ConsolidatedShipment[] = [
  { id: 1, fecha_despacho: '2026-07-15', cantidad_animales: 80, planta_beneficio: 'Frigorífico San José', camiones_requeridos: 2, estado: 'PLANIFICADO' }
];

// Helper functions to get/set localStorage data
const getData = <T>(key: string, seed: T[]): T[] => {
  const data = localStorage.getItem(key);
  if (!data) {
    localStorage.setItem(key, JSON.stringify(seed));
    return seed;
  }
  return JSON.parse(data);
};

const setData = <T>(key: string, data: T[]): void => {
  localStorage.setItem(key, JSON.stringify(data));
};

export const mockDb = {
  getUsers: () => getData<User>('pc_users', seedUsers),
  saveUsers: (users: User[]) => setData<User>('pc_users', users),

  getCooperatives: () => getData<Cooperative>('pc_cooperatives', seedCooperatives),
  saveCooperatives: (coops: Cooperative[]) => setData<Cooperative>('pc_cooperatives', coops),

  getFarms: () => getData<Farm>('pc_farms', seedFarms),
  saveFarms: (farms: Farm[]) => setData<Farm>('pc_farms', farms),

  getCorrals: () => getData<Corral>('pc_corrals', seedCorrals),
  saveCorrals: (corrals: Corral[]) => setData<Corral>('pc_corrals', corrals),

  getBatches: () => {
    const batches = getData<Batch>('pc_batches', seedBatches);
    const movements = mockDb.getLotMovements();
    const feedings = mockDb.getFeedDeliveries();
    const treatments = mockDb.getTreatments();
    
    return batches.map(b => {
      // Calculate dynamic animal count
      const lotMovements = movements.filter(m => m.batch_id === b.id);
      let saldo = 0;
      lotMovements.forEach(m => {
        if (m.tipo === 'INGRESO' || m.tipo === 'TRASLADO_ENTRADA') {
          saldo += m.cantidad;
        } else if (m.tipo === 'TRASLADO_SALIDA' || m.tipo === 'SALIDA' || m.tipo === 'BAJA') {
          saldo -= m.cantidad;
        }
      });

      // Calculate dynamic feed cost
      const lotFeedings = feedings.filter(f => f.batch_id === b.id);
      const feedCost = lotFeedings.reduce((sum, f) => sum + f.costo_total, 0);

      // Calculate withdrawal period (Periodo de Retiro)
      const lotTreatments = treatments.filter(t => t.batch_id === b.id && t.estado === 'ACTIVO');
      let retiroActivo = false;
      let diasRestantes = 0;

      const today = new Date();
      today.setHours(0,0,0,0);

      lotTreatments.forEach(t => {
        const vencRetiro = new Date(t.fecha_vencimiento_retiro);
        vencRetiro.setHours(0,0,0,0);
        if (vencRetiro.getTime() >= today.getTime()) {
          retiroActivo = true;
          const diffTime = vencRetiro.getTime() - today.getTime();
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          if (diffDays > diasRestantes) {
            diasRestantes = diffDays;
          }
        }
      });

      return { 
        ...b, 
        saldo_actual: saldo,
        costo_acumulado_alimento: feedCost,
        retiro_activo: retiroActivo,
        dias_retiro_restantes: diasRestantes
      };
    });
  },
  saveBatches: (batches: Batch[]) => setData<Batch>('pc_batches', batches),

  getLotMovements: () => getData<LotMovement>('pc_lot_movements', seedLotMovements),
  saveLotMovements: (movements: LotMovement[]) => setData<LotMovement>('pc_lot_movements', movements),

  getAnimals: () => getData<Animal>('pc_animals', seedAnimals),
  saveAnimals: (animals: Animal[]) => setData<Animal>('pc_animals', animals),

  getAnimalMovements: () => getData<AnimalMovement>('pc_animal_movements', seedAnimalMovements),
  saveAnimalMovements: (movements: AnimalMovement[]) => setData<AnimalMovement>('pc_animal_movements', movements),

  getProducts: () => getData<Product>('pc_products', seedProducts),
  saveProducts: (products: Product[]) => setData<Product>('pc_products', products),

  getProviders: () => getData<Provider>('pc_providers', seedProviders),
  saveProviders: (providers: Provider[]) => setData<Provider>('pc_providers', providers),

  getInventoryBatches: () => {
    const batches = getData<InventoryBatch>('pc_inventory_batches', seedInventoryBatches);
    const products = mockDb.getProducts();
    const providers = mockDb.getProviders();
    
    return batches.map(b => {
      const prod = products.find(p => p.id === b.product_id);
      const prov = providers.find(p => p.id === b.provider_id);
      return {
        ...b,
        product_nombre: prod ? prod.nombre : 'Insumo Desconocido',
        provider_nombre: prov ? prov.nombre : 'Proveedor Desconocido'
      };
    });
  },
  saveInventoryBatches: (batches: InventoryBatch[]) => setData<InventoryBatch>('pc_inventory_batches', batches),

  getFeedDeliveries: () => getData<FeedDelivery>('pc_feed_deliveries', seedFeedDeliveries),
  saveFeedDeliveries: (deliveries: FeedDelivery[]) => setData<FeedDelivery>('pc_feed_deliveries', deliveries),

  getTreatments: () => {
    const treatments = getData<Treatment>('pc_treatments', seedTreatments);
    const products = mockDb.getProducts();
    const batches = mockDb.getBatches();
    const users = mockDb.getUsers();

    return treatments.map(t => {
      const prod = products.find(p => p.id === t.product_id);
      const batch = batches.find(b => b.id === t.batch_id);
      const u = users.find(usr => usr.id === t.veterinario_id);
      return {
        ...t,
        product_nombre: prod ? prod.nombre : 'Medicamento',
        batch_codigo: batch ? batch.codigo : 'Lote',
        veterinario_nombre: u ? u.nombre : 'Veterinario'
      };
    });
  },
  saveTreatments: (treatments: Treatment[]) => setData<Treatment>('pc_treatments', treatments),

  getBiosecurity: () => {
    const checks = getData<BiosecurityCheck>('pc_biosecurity', seedBiosecurity);
    const users = mockDb.getUsers();
    return checks.map(c => {
      const u = users.find(usr => usr.id === c.responsable_id);
      return {
        ...c,
        responsable_nombre: u ? u.nombre : 'Responsable'
      };
    });
  },
  saveBiosecurity: (checks: BiosecurityCheck[]) => setData<BiosecurityCheck>('pc_biosecurity', checks),

  getVisits: () => {
    const visits = getData<VeterinaryVisit>('pc_visits', seedVisits);
    const users = mockDb.getUsers();
    return visits.map(v => {
      const u = users.find(usr => usr.id === v.veterinario_id);
      return {
        ...v,
        veterinario_nombre: u ? u.nombre : 'Veterinario'
      };
    });
  },
  saveVisits: (visits: VeterinaryVisit[]) => setData<VeterinaryVisit>('pc_visits', visits),

  getWeighingLogs: () => {
    const weighings = getData<WeighingLog>('pc_weighings', seedWeighings);
    const batches = mockDb.getBatches();
    return weighings.map(w => {
      const b = batches.find(lot => lot.id === w.batch_id);
      return {
        ...w,
        batch_codigo: b ? b.codigo : 'Lote'
      };
    });
  },
  saveWeighingLogs: (weighings: WeighingLog[]) => setData<WeighingLog>('pc_weighings', weighings),

  getOverheadCosts: () => getData<OverheadCost>('pc_overheads', seedOverheads),
  saveOverheadCosts: (overheads: OverheadCost[]) => setData<OverheadCost>('pc_overheads', overheads),

  getQrLogs: () => {
    const logs = getData<QRReadLog>('pc_qr_logs', seedQrLogs);
    const users = mockDb.getUsers();
    return logs.map(l => {
      const u = users.find(usr => usr.id === l.usuario_id);
      return {
        ...l,
        responsable_nombre: u ? u.nombre : 'Operador'
      };
    });
  },
  saveQrLogs: (logs: QRReadLog[]) => setData<QRReadLog>('pc_qr_logs', logs),

  getCooperativeOrders: () => {
    const orders = getData<CooperativeOrder>('pc_coop_orders', seedCooperativeOrders);
    const products = mockDb.getProducts();
    return orders.map(o => {
      const prod = products.find(p => p.id === o.product_id);
      return {
        ...o,
        product_nombre: prod ? prod.nombre : 'Insumo'
      };
    });
  },
  saveCooperativeOrders: (orders: CooperativeOrder[]) => setData<CooperativeOrder>('pc_coop_orders', orders),

  getProductRequests: () => {
    const requests = getData<ProductRequest>('pc_prod_requests', seedProductRequests);
    const users = mockDb.getUsers();
    return requests.map(r => {
      const u = users.find(usr => usr.id === r.productor_id);
      return {
        ...r,
        productor_nombre: u ? u.nombre : 'Productor'
      };
    });
  },
  saveProductRequests: (requests: ProductRequest[]) => setData<ProductRequest>('pc_prod_requests', requests),

  getReservations: () => {
    const list = getData<EquipmentReservation>('pc_reservations', seedReservations);
    const farms = mockDb.getFarms();
    return list.map(r => {
      const f = farms.find(farm => farm.id === r.farm_id);
      return {
        ...r,
        farm_nombre: f ? f.nombre : 'Granja'
      };
    });
  },
  saveReservations: (reservations: EquipmentReservation[]) => setData<EquipmentReservation>('pc_reservations', reservations),

  getShipments: () => getData<ConsolidatedShipment>('pc_shipments', seedShipments),
  saveShipments: (shipments: ConsolidatedShipment[]) => setData<ConsolidatedShipment>('pc_shipments', shipments),

  getAuditLogs: () => getData<AuditLog>('pc_audit_logs', []),
  saveAuditLogs: (logs: AuditLog[]) => setData<AuditLog>('pc_audit_logs', logs),

  addAuditLog: (user: User | null, action: string, entity: string, entityId: number | null, prevVal: any = null, newVal: any = null) => {
    const logs = mockDb.getAuditLogs();
    const newLog: AuditLog = {
      id: logs.length + 1,
      user_id: user ? user.id : null,
      user_nombre: user ? user.nombre : 'Sistema',
      accion: action,
      entidad: entity,
      entidad_id: entityId,
      valores_anteriores: prevVal,
      valores_nuevos: newVal,
      fecha_hora: new Date().toLocaleString('es-CO')
    };
    logs.unshift(newLog); // Show newest logs first
    mockDb.saveAuditLogs(logs);
  }
};
