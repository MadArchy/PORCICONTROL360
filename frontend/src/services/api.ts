import { mockDb } from './mockDb';
import type { User, Farm, Corral, Cooperative, Batch, LotMovement, Animal, AnimalMovement, Product, Provider, InventoryBatch, FeedDelivery, Treatment, BiosecurityCheck, VeterinaryVisit, WeighingLog, OverheadCost, QRReadLog, CooperativeOrder, ProductRequest, EquipmentReservation, ConsolidatedShipment } from './mockDb';

const USE_MOCK_API = true;

// Helper to get current authenticated user based on mock token (which is the email)
const getAuthenticatedUser = (): User | null => {
  const token = localStorage.getItem('token');
  if (!token) return null;
  const users = mockDb.getUsers();
  return users.find(u => u.email === token) || null;
};

const api = {
  get: async (url: string, _config?: any): Promise<{ data: any }> => {
    if (!USE_MOCK_API) {
      return { data: null };
    }

    await new Promise(resolve => setTimeout(resolve, 150));
    const currentUser = getAuthenticatedUser();
    if (!currentUser) throw new Error('No autorizado');

    if (url === '/auth/me') {
      return { data: currentUser };
    }

    if (url === '/users') {
      const allUsers = mockDb.getUsers();
      if (currentUser.rol === 'ADMIN_COOPERATIVA') {
        return { data: allUsers };
      } else if (currentUser.rol === 'PRODUCTOR') {
        const farms = mockDb.getFarms().filter(f => f.productor_id === currentUser.id);
        const farmIds = farms.map(f => f.id);
        return { data: allUsers.filter(u => u.farm_id && farmIds.includes(u.farm_id)) };
      }
      return { data: [] };
    }

    if (url === '/cooperatives') {
      return { data: mockDb.getCooperatives() };
    }

    if (url === '/farms') {
      const allFarms = mockDb.getFarms();
      if (currentUser.rol === 'ADMIN_COOPERATIVA') {
        return { data: allFarms };
      } else if (currentUser.rol === 'PRODUCTOR') {
        return { data: allFarms.filter(f => f.productor_id === currentUser.id) };
      } else if (currentUser.farm_id) {
        return { data: allFarms.filter(f => f.id === currentUser.farm_id) };
      }
      return { data: [] };
    }

    if (url.startsWith('/corrals')) {
      const urlObj = new URL(url, 'http://localhost');
      const farmId = parseInt(urlObj.searchParams.get('farm_id') || '0');
      const allCorrals = mockDb.getCorrals();
      return { data: allCorrals.filter(c => c.farm_id === farmId) };
    }

    if (url.startsWith('/batches')) {
      const allBatches = mockDb.getBatches();
      const urlObj = new URL(url, 'http://localhost');
      const farmIdParam = urlObj.searchParams.get('farm_id');
      
      let filtered = allBatches;
      if (farmIdParam) {
        filtered = filtered.filter(b => b.granja_id === parseInt(farmIdParam));
      }

      if (currentUser.rol === 'PRODUCTOR') {
        const myFarms = mockDb.getFarms().filter(f => f.productor_id === currentUser.id).map(f => f.id);
        filtered = filtered.filter(b => myFarms.includes(b.granja_id));
      } else if (['OPERARIO', 'VETERINARIO', 'BODEGA'].includes(currentUser.rol)) {
        filtered = filtered.filter(b => b.granja_id === currentUser.farm_id);
      }

      return { data: filtered };
    }

    if (url.startsWith('/lot-movements')) {
      const urlObj = new URL(url, 'http://localhost');
      const batchId = parseInt(urlObj.searchParams.get('batch_id') || '0');
      const allMovements = mockDb.getLotMovements();
      const users = mockDb.getUsers();
      
      const filtered = allMovements
        .filter(m => m.batch_id === batchId)
        .map(m => {
          const u = users.find(usr => usr.id === m.usuario_id);
          return { ...m, usuario_nombre: u ? u.nombre : 'Operador' };
        });
      return { data: filtered };
    }

    if (url.startsWith('/animals')) {
      const allAnimals = mockDb.getAnimals();
      const urlObj = new URL(url, 'http://localhost');
      const farmIdParam = urlObj.searchParams.get('farm_id');
      
      let filtered = allAnimals;
      if (farmIdParam) {
        filtered = filtered.filter(a => a.granja_id === parseInt(farmIdParam));
      }

      if (currentUser.rol === 'PRODUCTOR') {
        const myFarms = mockDb.getFarms().filter(f => f.productor_id === currentUser.id).map(f => f.id);
        filtered = filtered.filter(a => myFarms.includes(a.granja_id));
      } else if (['OPERARIO', 'VETERINARIO', 'BODEGA'].includes(currentUser.rol)) {
        filtered = filtered.filter(a => a.granja_id === currentUser.farm_id);
      }
      return { data: filtered };
    }

    if (url.startsWith('/animal-movements')) {
      const urlObj = new URL(url, 'http://localhost');
      const animalId = parseInt(urlObj.searchParams.get('animal_id') || '0');
      const allMovements = mockDb.getAnimalMovements();
      return { data: allMovements.filter(m => m.animal_id === animalId) };
    }

    if (url === '/products') {
      return { data: mockDb.getProducts() };
    }

    if (url === '/providers') {
      return { data: mockDb.getProviders() };
    }

    if (url === '/inventory') {
      return { data: mockDb.getInventoryBatches() };
    }

    if (url.startsWith('/feedings')) {
      const urlObj = new URL(url, 'http://localhost');
      const batchId = parseInt(urlObj.searchParams.get('batch_id') || '0');
      const feedings = mockDb.getFeedDeliveries();
      const products = mockDb.getProducts();
      const invBatches = mockDb.getInventoryBatches();
      
      const filtered = feedings
        .filter(f => f.batch_id === batchId)
        .map(f => {
          const invBatch = invBatches.find(i => i.id === f.inventory_batch_id);
          const prod = invBatch ? products.find(p => p.id === invBatch.product_id) : null;
          return {
            ...f,
            insumo_nombre: prod ? prod.nombre : 'Alimento',
            unidad_medida: prod ? prod.unidad_medida : 'kg'
          };
        });
      return { data: filtered };
    }

    if (url === '/treatments') {
      const list = mockDb.getTreatments();
      if (currentUser.rol === 'PRODUCTOR') {
        const myFarms = mockDb.getFarms().filter(f => f.productor_id === currentUser.id).map(f => f.id);
        const batches = mockDb.getBatches().filter(b => myFarms.includes(b.granja_id)).map(b => b.id);
        return { data: list.filter(t => t.batch_id && batches.includes(t.batch_id)) };
      } else if (currentUser.farm_id) {
        const batches = mockDb.getBatches().filter(b => b.granja_id === currentUser.farm_id).map(b => b.id);
        return { data: list.filter(t => t.batch_id && batches.includes(t.batch_id)) };
      }
      return { data: list };
    }

    if (url === '/biosecurity') {
      const list = mockDb.getBiosecurity();
      if (currentUser.rol === 'PRODUCTOR') {
        const myFarms = mockDb.getFarms().filter(f => f.productor_id === currentUser.id).map(f => f.id);
        return { data: list.filter(c => myFarms.includes(c.farm_id)) };
      } else if (currentUser.farm_id) {
        return { data: list.filter(c => c.farm_id === currentUser.farm_id) };
      }
      return { data: list };
    }

    if (url === '/visits') {
      const list = mockDb.getVisits();
      if (currentUser.rol === 'PRODUCTOR') {
        const myFarms = mockDb.getFarms().filter(f => f.productor_id === currentUser.id).map(f => f.id);
        return { data: list.filter(v => myFarms.includes(v.farm_id)) };
      } else if (currentUser.farm_id) {
        return { data: list.filter(v => v.farm_id === currentUser.farm_id) };
      }
      return { data: list };
    }

    if (url.startsWith('/weighings')) {
      const urlObj = new URL(url, 'http://localhost');
      const batchIdParam = urlObj.searchParams.get('batch_id');
      const list = mockDb.getWeighingLogs();

      if (batchIdParam) {
        return { data: list.filter(w => w.batch_id === parseInt(batchIdParam)) };
      }
      return { data: list };
    }

    if (url.startsWith('/overheads')) {
      const list = mockDb.getOverheadCosts();
      if (currentUser.rol === 'PRODUCTOR') {
        const myFarms = mockDb.getFarms().filter(f => f.productor_id === currentUser.id).map(f => f.id);
        return { data: list.filter(o => myFarms.includes(o.farm_id)) };
      } else if (currentUser.farm_id) {
        return { data: list.filter(o => o.farm_id === currentUser.farm_id) };
      }
      return { data: list };
    }

    if (url.startsWith('/batches/') && url.endsWith('/financials')) {
      const parts = url.split('/');
      const batchId = parseInt(parts[2]);
      const batches = mockDb.getBatches();
      const batch = batches.find(b => b.id === batchId);
      if (!batch) throw new Error('Lote no encontrado');

      const feedings = mockDb.getFeedDeliveries().filter(f => f.batch_id === batchId);
      const foodCost = feedings.reduce((sum, f) => sum + f.costo_total, 0);
      const totalFeedKg = feedings.reduce((sum, f) => sum + f.cantidad, 0);

      const treatments = mockDb.getTreatments().filter(t => t.batch_id === batchId);
      const medicineCost = treatments.length * 150000;

      const allActiveLots = batches.filter(b => b.granja_id === batch.granja_id && b.estado === 'ACTIVO');
      const overheads = mockDb.getOverheadCosts().filter(o => o.farm_id === batch.granja_id);
      const totalOverhead = overheads.reduce((sum, o) => sum + o.monto, 0);
      const prorratedOverhead = allActiveLots.length > 0 ? (totalOverhead / allActiveLots.length) : 0;

      const totalCost = foodCost + medicineCost + prorratedOverhead;
      const weighings = mockDb.getWeighingLogs().filter(w => w.batch_id === batchId).sort((a,b) => new Date(a.fecha).getTime() - new Date(b.fecha).getTime());

      let adg = 0;
      let fcr = 0;
      let initialWeight = batch.peso_inicial || 15;
      let finalWeight = initialWeight;

      if (weighings.length >= 2) {
        const first = weighings[0];
        const last = weighings[weighings.length - 1];
        
        const days = Math.ceil((new Date(last.fecha).getTime() - new Date(first.fecha).getTime()) / (1000 * 60 * 60 * 24));
        if (days > 0) {
          adg = (last.peso_promedio - first.peso_promedio) / days;
        }
        finalWeight = last.peso_promedio;
      } else if (weighings.length === 1) {
        finalWeight = weighings[0].peso_promedio;
      }

      const totalGain = finalWeight - initialWeight;
      if (totalGain > 0) {
        fcr = totalFeedKg / totalGain;
      }

      return {
        data: {
          costo_alimento: foodCost,
          costo_medicinas: medicineCost,
          costo_fijos: prorratedOverhead,
          costo_total: totalCost,
          gdp: adg,
          ca: fcr,
          peso_inicial: initialWeight,
          peso_actual: finalWeight,
          saldo_lote: batch.saldo_actual || 0
        }
      };
    }

    if (url === '/qr-logs') {
      return { data: mockDb.getQrLogs() };
    }

    if (url === '/cooperative-orders') {
      return { data: mockDb.getCooperativeOrders() };
    }

    if (url === '/product-requests') {
      const list = mockDb.getProductRequests();
      if (currentUser.rol === 'PRODUCTOR') {
        return { data: list.filter(r => r.productor_id === currentUser.id) };
      }
      return { data: list };
    }

    if (url === '/reservations') {
      return { data: mockDb.getReservations() };
    }

    if (url === '/shipments') {
      return { data: mockDb.getShipments() };
    }

    if (url === '/cooperative/kpis') {
      if (currentUser.rol !== 'ADMIN_COOPERATIVA') throw new Error('No autorizado');
      
      const inventory = mockDb.getInventoryBatches();
      const totalInventoryVal = inventory.reduce((sum, b) => sum + (b.cantidad_actual * b.costo_unitario), 0);
      
      return {
        data: {
          conversion_promedio_regional: 2.85,
          costo_kilogramo_promedio_regional: 6420,
          valor_inventario_consolidado: totalInventoryVal,
          afiliados_activos: 14
        }
      };
    }

    if (url === '/audit') {
      if (currentUser.rol !== 'ADMIN_COOPERATIVA') {
        throw new Error('Prohibido');
      }
      return { data: mockDb.getAuditLogs() };
    }

    throw new Error(`Endpoint mock no implementado: GET ${url}`);
  },

  post: async (url: string, data?: any, _config?: any): Promise<{ data: any }> => {
    if (!USE_MOCK_API) {
      return { data: null };
    }

    await new Promise(resolve => setTimeout(resolve, 200));
    const currentUser = getAuthenticatedUser();

    if (url === '/auth/login') {
      let email = '';
      let password = '';
      if (data instanceof URLSearchParams) {
        email = data.get('username') || '';
        password = data.get('password') || '';
      } else {
        email = data?.username || '';
        password = data?.password || '';
      }

      const users = mockDb.getUsers();
      const user = users.find(u => u.email === email);
      if (user && (password === 'admin123' || password === 'productor123' || password === 'operario123' || password === 'veterinario123' || password === 'bodega123')) {
        mockDb.addAuditLog(user, 'LOGIN_SUCCESS', 'User', user.id, null, { email: user.email });
        return { data: { access_token: user.email, token_type: 'bearer' } };
      }
      throw new Error('Credenciales inválidas');
    }

    if (!currentUser) throw new Error('No autorizado');

    if (url === '/users') {
      if (currentUser.rol !== 'ADMIN_COOPERATIVA') throw new Error('Prohibido');
      const users = mockDb.getUsers();
      if (users.find(u => u.email === data.email)) throw new Error('El correo ya está registrado');

      const newUser: User = {
        id: users.length + 1,
        email: data.email,
        nombre: data.nombre,
        rol: data.rol,
        cooperative_id: data.cooperative_id || 1,
        farm_id: data.farm_id || null,
        activo: true
      };
      users.push(newUser);
      mockDb.saveUsers(users);
      mockDb.addAuditLog(currentUser, 'CREATE_USER', 'User', newUser.id, null, newUser);
      return { data: newUser };
    }

    if (url === '/cooperatives') {
      if (currentUser.rol !== 'ADMIN_COOPERATIVA') throw new Error('Prohibido');
      const coops = mockDb.getCooperatives();
      const newCoop: Cooperative = {
        id: coops.length + 1,
        nombre: data.nombre,
        nit: data.nit,
        contacto: data.contacto || null
      };
      coops.push(newCoop);
      mockDb.saveCooperatives(coops);
      mockDb.addAuditLog(currentUser, 'CREATE_COOP', 'Cooperative', newCoop.id, null, newCoop);
      return { data: newCoop };
    }

    if (url === '/farms') {
      if (!['ADMIN_COOPERATIVA', 'PRODUCTOR'].includes(currentUser.rol)) throw new Error('Prohibido');
      const farms = mockDb.getFarms();
      const newFarm: Farm = {
        id: farms.length + 1,
        nombre: data.nombre,
        rspp: data.rspp,
        ubicacion: data.ubicacion || null,
        cooperative_id: data.cooperative_id || 1,
        productor_id: data.productor_id
      };
      farms.push(newFarm);
      mockDb.saveFarms(farms);
      mockDb.addAuditLog(currentUser, 'CREATE_FARM', 'Farm', newFarm.id, null, newFarm);
      return { data: newFarm };
    }

    if (url === '/corrals') {
      if (!['ADMIN_COOPERATIVA', 'PRODUCTOR'].includes(currentUser.rol)) throw new Error('Prohibido');
      const corrals = mockDb.getCorrals();
      const newCorral: Corral = {
        id: corrals.length + 1,
        codigo: data.codigo,
        capacidad: parseInt(data.capacidad),
        farm_id: data.farm_id
      };
      corrals.push(newCorral);
      mockDb.saveCorrals(corrals);
      mockDb.addAuditLog(currentUser, 'CREATE_CORRAL', 'Corral', newCorral.id, null, newCorral);
      return { data: newCorral };
    }

    if (url === '/batches') {
      const batches: Batch[] = mockDb.getBatches();
      if (batches.find(b => b.codigo === data.codigo)) {
        throw new Error('Ya existe un lote registrado con ese código único');
      }

      const newBatch: Batch = {
        id: batches.length + 1,
        codigo: data.codigo,
        granja_id: data.granja_id,
        corral_id: data.corral_id,
        fase_actual: data.fase_actual,
        fecha_inicio: data.fecha_inicio || new Date().toISOString().split('T')[0],
        peso_inicial: data.peso_inicial ? parseFloat(data.peso_inicial) : null,
        estado: 'ACTIVO',
        saldo_actual: parseInt(data.cantidad)
      };

      batches.push(newBatch);
      mockDb.saveBatches(batches);

      const movements = mockDb.getLotMovements();
      const newMovement: LotMovement = {
        id: movements.length + 1,
        batch_id: newBatch.id,
        tipo: 'INGRESO',
        cantidad: parseInt(data.cantidad),
        peso_promedio: data.peso_inicial ? parseFloat(data.peso_inicial) : null,
        corral_origen_id: null,
        corral_destino_id: data.corral_id,
        motivo: 'Ingreso inicial del lote',
        fecha: newBatch.fecha_inicio,
        usuario_id: currentUser.id,
        observaciones: 'Registro automático de lote nuevo'
      };
      movements.push(newMovement);
      mockDb.saveLotMovements(movements);

      const weighings: WeighingLog[] = mockDb.getWeighingLogs();
      const initialWeigh: WeighingLog = {
        id: weighings.length + 1,
        batch_id: newBatch.id,
        animal_id: null,
        fecha: newBatch.fecha_inicio,
        peso_promedio: data.peso_inicial ? parseFloat(data.peso_inicial) : 15,
        cantidad_pesada: parseInt(data.cantidad),
        observaciones: 'Peso al ingreso'
      };
      weighings.push(initialWeigh);
      mockDb.saveWeighingLogs(weighings);

      mockDb.addAuditLog(currentUser, 'CREATE_BATCH', 'Batch', newBatch.id, null, newBatch);
      return { data: { ...newBatch, saldo_actual: newMovement.cantidad } };
    }

    if (url.startsWith('/lot-movements')) {
      const urlObj = new URL(url, 'http://localhost');
      const batchId = parseInt(urlObj.searchParams.get('batch_id') || '0');
      const batches: Batch[] = mockDb.getBatches();
      const batch = batches.find(b => b.id === batchId);
      if (!batch) throw new Error('Lote no encontrado');

      // WITHDRAWAL PERIOD CHECK
      if (data.tipo === 'SALIDA' && batch.retiro_activo) {
        throw new Error(`¡Lote bloqueado preventivamente! El lote se encuentra en periodo de retiro de medicamentos activo (${batch.dias_retiro_restantes} días restantes). No se permite la movilización externa o beneficio comercial.`);
      }

      const qty = parseInt(data.cantidad);
      const currentSaldo = batch.saldo_actual || 0;

      if (['TRASLADO_SALIDA', 'SALIDA', 'BAJA'].includes(data.tipo) && currentSaldo < qty) {
        throw new Error(`Saldo insuficiente. El lote solo tiene ${currentSaldo} animales disponibles.`);
      }

      const movements = mockDb.getLotMovements();
      const newMovement: LotMovement = {
        id: movements.length + 1,
        batch_id: batchId,
        tipo: data.tipo,
        cantidad: qty,
        peso_promedio: data.peso_promedio ? parseFloat(data.peso_promedio) : null,
        corral_origen_id: data.corral_origen_id || null,
        corral_destino_id: data.corral_destino_id || null,
        motivo: data.motivo || null,
        fecha: new Date().toISOString().split('T')[0],
        usuario_id: currentUser.id,
        observaciones: data.observaciones || null
      };

      movements.push(newMovement);
      mockDb.saveLotMovements(movements);

      if (data.tipo === 'TRASLADO') {
        newMovement.tipo = 'TRASLADO_SALIDA';
        
        const ingressMovement: LotMovement = {
          id: movements.length + 1,
          batch_id: batchId,
          tipo: 'TRASLADO_ENTRADA',
          cantidad: qty,
          peso_promedio: data.peso_promedio ? parseFloat(data.peso_promedio) : null,
          corral_origen_id: data.corral_origen_id || null,
          corral_destino_id: data.corral_destino_id || null,
          motivo: 'Traslado interno de corral',
          fecha: newMovement.fecha,
          usuario_id: currentUser.id,
          observaciones: `Ingreso por traslado desde corral origen`
        };
        movements.push(ingressMovement);
        mockDb.saveLotMovements(movements);

        const rawBatches = mockDb.getBatches();
        const bIdx = rawBatches.findIndex(b => b.id === batchId);
        if (bIdx !== -1 && data.corral_destino_id) {
          rawBatches[bIdx].corral_id = data.corral_destino_id;
          mockDb.saveBatches(rawBatches);
        }
      }

      mockDb.addAuditLog(currentUser, 'CREATE_LOT_MOVEMENT', 'LotMovement', newMovement.id, null, newMovement);
      return { data: newMovement };
    }

    if (url === '/animals') {
      const animals = mockDb.getAnimals();
      if (animals.find(a => a.codigo === data.codigo)) {
        throw new Error('Ya existe un animal registrado con esa chapa/tatuaje único');
      }

      const newAnimal: Animal = {
        id: animals.length + 1,
        codigo: data.codigo,
        lote_id: data.lote_id || null,
        granja_id: data.granja_id,
        sexo: data.sexo,
        raza: data.raza || null,
        es_reproductor: data.es_reproductor || true,
        estado: 'ACTIVO',
        fecha_ingreso: data.fecha_ingreso || new Date().toISOString().split('T')[0]
      };

      animals.push(newAnimal);
      mockDb.saveAnimals(animals);

      const movements = mockDb.getAnimalMovements();
      const newMovement: AnimalMovement = {
        id: movements.length + 1,
        animal_id: newAnimal.id,
        tipo: 'INGRESO',
        corral_origen_id: null,
        corral_destino_id: data.corral_id || null,
        lote_origen_id: null,
        lote_destino_id: data.lote_id || null,
        fecha: newAnimal.fecha_ingreso,
        motivo: 'Ingreso inicial',
        observaciones: 'Registro del reproductor'
      };
      movements.push(newMovement);
      mockDb.saveAnimalMovements(movements);

      mockDb.addAuditLog(currentUser, 'CREATE_ANIMAL', 'Animal', newAnimal.id, null, newAnimal);
      return { data: newAnimal };
    }

    if (url === '/products') {
      const products = mockDb.getProducts();
      const newProd: Product = {
        id: products.length + 1,
        nombre: data.nombre,
        categoria: data.categoria,
        unidad_medida: data.unidad_medida,
        stock_minimo: parseFloat(data.stock_minimo || '0')
      };
      products.push(newProd);
      mockDb.saveProducts(products);
      mockDb.addAuditLog(currentUser, 'CREATE_PRODUCT', 'Product', newProd.id, null, newProd);
      return { data: newProd };
    }

    if (url === '/providers') {
      const providers = mockDb.getProviders();
      const newProv: Provider = {
        id: providers.length + 1,
        nombre: data.nombre,
        nit: data.nit,
        contacto: data.contacto || null
      };
      providers.push(newProv);
      mockDb.saveProviders(providers);
      mockDb.addAuditLog(currentUser, 'CREATE_PROVIDER', 'Provider', newProv.id, null, newProv);
      return { data: newProv };
    }

    if (url === '/inventory') {
      const batches: InventoryBatch[] = mockDb.getInventoryBatches();
      const newInvBatch: InventoryBatch = {
        id: batches.length + 1,
        product_id: parseInt(data.product_id),
        provider_id: parseInt(data.provider_id),
        numero_lote: data.numero_lote,
        cantidad_inicial: parseFloat(data.cantidad),
        cantidad_actual: parseFloat(data.cantidad),
        costo_unitario: parseFloat(data.costo_unitario),
        fecha_vencimiento: data.fecha_vencimiento,
        fecha_ingreso: new Date().toISOString().split('T')[0]
      };
      batches.push(newInvBatch);
      mockDb.saveInventoryBatches(batches);
      mockDb.addAuditLog(currentUser, 'CREATE_INVENTORY_BATCH', 'InventoryBatch', newInvBatch.id, null, newInvBatch);
      return { data: newInvBatch };
    }

    if (url.startsWith('/feedings')) {
      const urlObj = new URL(url, 'http://localhost');
      const batchId = parseInt(urlObj.searchParams.get('batch_id') || '0');
      const productId = parseInt(data.product_id);
      let qtyNeeded = parseFloat(data.cantidad);

      const products = mockDb.getProducts();
      const prod = products.find(p => p.id === productId);
      if (!prod) throw new Error('Producto no encontrado');

      const inventory = mockDb.getInventoryBatches();
      const eligibleBatches = inventory
        .filter(b => b.product_id === productId && b.cantidad_actual > 0)
        .sort((a, b) => new Date(a.fecha_vencimiento).getTime() - new Date(b.fecha_vencimiento).getTime());

      const totalAvailable = eligibleBatches.reduce((sum, b) => sum + b.cantidad_actual, 0);
      if (totalAvailable < qtyNeeded) {
        throw new Error(`¡Inventario insuficiente de ${prod.nombre}! Disponible: ${totalAvailable} ${prod.unidad_medida}. Requerido: ${qtyNeeded}.`);
      }

      const deliveries = mockDb.getFeedDeliveries();
      let costSum = 0;

      for (const invBatch of eligibleBatches) {
        if (qtyNeeded <= 0) break;

        const actualBatch = inventory.find(i => i.id === invBatch.id);
        if (!actualBatch) continue;

        const qtyToTake = Math.min(actualBatch.cantidad_actual, qtyNeeded);
        actualBatch.cantidad_actual -= qtyToTake;
        qtyNeeded -= qtyToTake;
        
        const costSegment = qtyToTake * actualBatch.costo_unitario;
        costSum += costSegment;

        const newDelivery: FeedDelivery = {
          id: deliveries.length + 1,
          batch_id: batchId,
          inventory_batch_id: actualBatch.id,
          cantidad: qtyToTake,
          costo_total: costSegment,
          fecha: new Date().toISOString().split('T')[0],
          usuario_id: currentUser.id,
          observaciones: data.observaciones || 'Consumo registrado'
        };
        deliveries.push(newDelivery);
      }

      mockDb.saveInventoryBatches(inventory);
      mockDb.saveFeedDeliveries(deliveries);
      mockDb.addAuditLog(currentUser, 'CREATE_FEEDING', 'FeedDelivery', deliveries[deliveries.length - 1].id, null, { batch_id: batchId, total_cost: costSum });
      return { data: { msg: 'Consumo registrado exitosamente', costo_total: costSum } };
    }

    if (url === '/treatments') {
      const list: Treatment[] = mockDb.getTreatments();
      const diasRetiro = parseInt(data.periodo_retiro_dias || '0');
      
      const start = new Date(data.fecha_inicio || Date.now());
      const end = new Date(start.getTime() + diasRetiro * 24 * 60 * 60 * 1000);

      const newTx: Treatment = {
        id: list.length + 1,
        batch_id: data.batch_id ? parseInt(data.batch_id) : null,
        animal_id: data.animal_id ? parseInt(data.animal_id) : null,
        product_id: parseInt(data.product_id),
        dosis: data.dosis,
        fecha_inicio: data.fecha_inicio || new Date().toISOString().split('T')[0],
        periodo_retiro_dias: diasRetiro,
        fecha_vencimiento_retiro: end.toISOString().split('T')[0],
        veterinario_id: currentUser.id,
        estado: 'ACTIVO',
        observaciones: data.observaciones || null
      };

      list.push(newTx);
      mockDb.saveTreatments(list);
      mockDb.addAuditLog(currentUser, 'CREATE_TREATMENT', 'Treatment', newTx.id, null, newTx);
      return { data: newTx };
    }

    if (url === '/biosecurity') {
      const list: BiosecurityCheck[] = mockDb.getBiosecurity();
      const newCheck: BiosecurityCheck = {
        id: list.length + 1,
        farm_id: data.farm_id ? parseInt(data.farm_id) : (currentUser.farm_id || 1),
        fecha: new Date().toISOString().split('T')[0],
        responsable_id: currentUser.id,
        aprobado: data.aprobado,
        observaciones: data.observaciones || null,
        evidencia_doc_url: data.evidencia_doc_url || null
      };
      list.push(newCheck);
      mockDb.saveBiosecurity(list);
      mockDb.addAuditLog(currentUser, 'CREATE_BIOSECURITY_CHECK', 'BiosecurityCheck', newCheck.id, null, newCheck);
      return { data: newCheck };
    }

    if (url === '/visits') {
      const list: VeterinaryVisit[] = mockDb.getVisits();
      const newVisit: VeterinaryVisit = {
        id: list.length + 1,
        farm_id: data.farm_id ? parseInt(data.farm_id) : (currentUser.farm_id || 1),
        fecha: data.fecha || new Date().toISOString().split('T')[0],
        veterinario_id: currentUser.id,
        diagnostico: data.diagnostico,
        recomendaciones: data.recomendaciones || null,
        acta_firmada_url: data.acta_firmada_url || null
      };
      list.push(newVisit);
      mockDb.saveVisits(list);
      mockDb.addAuditLog(currentUser, 'CREATE_VET_VISIT', 'VeterinaryVisit', newVisit.id, null, newVisit);
      return { data: newVisit };
    }

    if (url === '/weighings') {
      const list: WeighingLog[] = mockDb.getWeighingLogs();
      const newLog: WeighingLog = {
        id: list.length + 1,
        batch_id: data.batch_id ? parseInt(data.batch_id) : null,
        animal_id: data.animal_id ? parseInt(data.animal_id) : null,
        fecha: data.fecha || new Date().toISOString().split('T')[0],
        peso_promedio: parseFloat(data.peso_promedio),
        cantidad_pesada: parseInt(data.cantidad_pesada || '1'),
        observaciones: data.observaciones || null
      };
      list.push(newLog);
      mockDb.saveWeighingLogs(list);
      mockDb.addAuditLog(currentUser, 'CREATE_WEIGHING', 'WeighingLog', newLog.id, null, newLog);
      return { data: newLog };
    }

    if (url === '/overheads') {
      const list: OverheadCost[] = mockDb.getOverheadCosts();
      const newCost: OverheadCost = {
        id: list.length + 1,
        farm_id: data.farm_id ? parseInt(data.farm_id) : (currentUser.farm_id || 1),
        concepto: data.concepto,
        monto: parseFloat(data.monto),
        tipo: data.tipo || 'MENSUAL',
        fecha: data.fecha || new Date().toISOString().split('T')[0],
        observaciones: data.observaciones || null
      };
      list.push(newCost);
      mockDb.saveOverheadCosts(list);
      mockDb.addAuditLog(currentUser, 'CREATE_OVERHEAD', 'OverheadCost', newCost.id, null, newCost);
      return { data: newCost };
    }

    if (url === '/qr-logs') {
      const list: QRReadLog[] = mockDb.getQrLogs();
      const newLog: QRReadLog = {
        id: list.length + 1,
        token_leido: data.token_leido,
        tipo_entidad: data.tipo_entidad,
        fecha_hora: new Date().toLocaleString('es-CO'),
        usuario_id: currentUser.id
      };
      list.unshift(newLog);
      mockDb.saveQrLogs(list);
      
      mockDb.addAuditLog(currentUser, 'QR_SCAN', 'QRReadLog', newLog.id, null, newLog);
      return { data: newLog };
    }

    if (url === '/cooperative-orders') {
      const list: CooperativeOrder[] = mockDb.getCooperativeOrders();
      const newOrder: CooperativeOrder = {
        id: list.length + 1,
        product_id: parseInt(data.product_id),
        cantidad_total: 0,
        estado: 'SOLICITANDO',
        fecha_creacion: new Date().toISOString().split('T')[0]
      };
      list.push(newOrder);
      mockDb.saveCooperativeOrders(list);
      mockDb.addAuditLog(currentUser, 'CREATE_COOP_ORDER', 'CooperativeOrder', newOrder.id, null, newOrder);
      return { data: newOrder };
    }

    if (url === '/product-requests') {
      const list: ProductRequest[] = mockDb.getProductRequests();
      const newReq: ProductRequest = {
        id: list.length + 1,
        cooperative_order_id: parseInt(data.cooperative_order_id),
        productor_id: currentUser.id,
        cantidad: parseFloat(data.cantidad),
        estado: 'PENDIENTE'
      };
      list.push(newReq);
      mockDb.saveProductRequests(list);

      // Dynamically add to the parent order total
      const orders = mockDb.getCooperativeOrders();
      const oIdx = orders.findIndex(o => o.id === newReq.cooperative_order_id);
      if (oIdx !== -1) {
        orders[oIdx].cantidad_total += newReq.cantidad;
        mockDb.saveCooperativeOrders(orders);
      }

      mockDb.addAuditLog(currentUser, 'CREATE_PRODUCT_REQUEST', 'ProductRequest', newReq.id, null, newReq);
      return { data: newReq };
    }

    if (url === '/reservations') {
      const list: EquipmentReservation[] = mockDb.getReservations();
      const newRes: EquipmentReservation = {
        id: list.length + 1,
        farm_id: currentUser.farm_id || 1,
        herramienta: data.herramienta,
        fecha_inicio: data.fecha_inicio,
        fecha_fin: data.fecha_fin,
        estado: 'RESERVADO'
      };
      list.push(newRes);
      mockDb.saveReservations(list);
      mockDb.addAuditLog(currentUser, 'CREATE_RESERVATION', 'EquipmentReservation', newRes.id, null, newRes);
      return { data: newRes };
    }

    if (url === '/shipments') {
      const list = mockDb.getShipments();
      const newShip: ConsolidatedShipment = {
        id: list.length + 1,
        fecha_despacho: data.fecha_despacho,
        cantidad_animales: parseInt(data.cantidad_animales),
        planta_beneficio: data.planta_beneficio,
        camiones_requeridos: Math.ceil(parseInt(data.cantidad_animales) / 40), // 40 animals per truck
        estado: 'PLANIFICADO'
      };
      list.push(newShip);
      mockDb.saveShipments(list);
      mockDb.addAuditLog(currentUser, 'CREATE_SHIPMENT', 'ConsolidatedShipment', newShip.id, null, newShip);
      return { data: newShip };
    }

    throw new Error(`Endpoint mock no implementado: POST ${url}`);
  },

  patch: async (url: string, data?: any, _config?: any): Promise<{ data: any }> => {
    if (!USE_MOCK_API) {
      return { data: null };
    }

    await new Promise(resolve => setTimeout(resolve, 200));
    const currentUser = getAuthenticatedUser();
    if (!currentUser) throw new Error('No autorizado');

    if (url.startsWith('/farms/')) {
      if (!['ADMIN_COOPERATIVA', 'PRODUCTOR'].includes(currentUser.rol)) throw new Error('Prohibido');
      const farmId = parseInt(url.split('/').pop() || '0');
      const farms = mockDb.getFarms();
      const farmIndex = farms.findIndex(f => f.id === farmId);
      if (farmIndex === -1) throw new Error('Granja no encontrada');
      
      const prevVal = { ...farms[farmIndex] };
      farms[farmIndex] = { ...farms[farmIndex], ...data };
      mockDb.saveFarms(farms);
      mockDb.addAuditLog(currentUser, 'UPDATE_FARM', 'Farm', farmId, prevVal, farms[farmIndex]);
      return { data: farms[farmIndex] };
    }

    if (url.startsWith('/treatments/')) {
      const txId = parseInt(url.split('/').pop() || '0');
      const list = mockDb.getTreatments();
      const idx = list.findIndex(t => t.id === txId);
      if (idx === -1) throw new Error('Tratamiento no encontrado');

      const prev = { ...list[idx] };
      list[idx] = { ...list[idx], ...data };
      mockDb.saveTreatments(list);
      mockDb.addAuditLog(currentUser, 'UPDATE_TREATMENT', 'Treatment', txId, prev, list[idx]);
      return { data: list[idx] };
    }

    if (url.startsWith('/cooperative-orders/')) {
      const orderId = parseInt(url.split('/').pop() || '0');
      const orders = mockDb.getCooperativeOrders();
      const idx = orders.findIndex(o => o.id === orderId);
      if (idx === -1) throw new Error('Orden no encontrada');

      const prev = { ...orders[idx] };
      orders[idx] = { ...orders[idx], ...data };
      mockDb.saveCooperativeOrders(orders);
      mockDb.addAuditLog(currentUser, 'UPDATE_COOP_ORDER', 'CooperativeOrder', orderId, prev, orders[idx]);
      return { data: orders[idx] };
    }

    throw new Error(`Endpoint mock no implementado: PATCH ${url}`);
  }
};

export default api;
export { USE_MOCK_API };
