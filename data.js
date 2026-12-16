/* =====================================================================
   INVERSIONES TECNO DIESEL · "Precisión en cada gota"
   data.js — Datos estructurados del sitio (100 % frontend)
   ---------------------------------------------------------------------
   · business  → contacto, WhatsApp y horario de atención
   · fleets    → tipos de flota (cilindros + factor de tarifa)
   · parts     → catálogo de piezas con precio de mantenimiento vs.
                 reconstrucción (USD referenciales, base = tractor)
   · levels    → 4 niveles de profundidad del visor 360° con
                 coordenadas exactas (%) de cada hotspot sobre la foto
   · services  → los 4 servicios del laboratorio (modal técnico)
   ===================================================================== */

window.TD_DATA = {
  business: {
    name: 'INVERSIONES TECNO DIESEL DE ALEXANDER RODRÍGUEZ',
    shortName: 'Inversiones Tecno Diesel',
    rif: 'V-18672814-5',
    waHeader: '*INVERSIONES TECNO DIESEL DE ALEXANDER RODRÍGUEZ (RIF V-18672814-5)*',
    slogan: 'Precisión en cada gota',
    location: 'Acarigua-Araure, Portuguesa, Venezuela',
    phones: [
      { label: '0414-5371880', wa: '584145371880', tel: '+584145371880' },
      { label: '0424-5147354', wa: '584245147354', tel: '+584245147354' }
    ],
    instagram: 'inversionestecnodiesel',
    timezone: 'America/Caracas',
    // 0 = domingo … 6 = sábado · rangos "HH:MM" en hora de Venezuela
    hours: {
      1: [['07:30', '12:00'], ['13:30', '17:30']],
      2: [['07:30', '12:00'], ['13:30', '17:30']],
      3: [['07:30', '12:00'], ['13:30', '17:30']],
      4: [['07:30', '12:00'], ['13:30', '17:30']],
      5: [['07:30', '12:00'], ['13:30', '17:30']],
      6: [['08:00', '12:00']]
    },
    hoursText: [
      ['Lunes a Viernes', '7:30 a.m. – 12:00 m · 1:30 – 5:30 p.m.'],
      ['Sábados', '8:00 a.m. – 12:00 m'],
      ['Domingos', 'Cerrado']
    ]
  },

  /* Selector de flota: el factor multiplica la tarifa base y los
     cilindros definen cuántos inyectores / válvulas / toberas se cotizan */
  fleets: [
    {
      id: 'tractor', name: 'Tractor Agrícola', short: 'Maquinaria', icon: 'tractor',
      cylinders: 4, factor: 1.0, brands: 'John Deere · New Holland · Massey Ferguson'
    },
    {
      id: 'camion', name: 'Camión de Carga', short: 'Carga pesada', icon: 'truck',
      cylinders: 6, factor: 1.3, brands: 'Mack · Cummins · Caterpillar'
    },
    {
      id: 'pickup', name: 'Pick-up / Vehículo Diésel', short: 'Vehículo', icon: 'car-front',
      cylinders: 8, factor: 0.9, brands: 'V8 HEUI · Common Rail ligero'
    }
  ],

  /* Catálogo de piezas (precios base en USD para Tractor Agrícola) */
  parts: {
    injector: {
      name: 'Inyectores Common Rail / HEUI', short: 'Inyectores', icon: 'syringe',
      perCylinder: true, unit: 'inyector',
      func: 'Pulverizan el gasoil dentro de cada cilindro a más de 1.600 bar, en el momento y la cantidad exactos. Si gotean o pulverizan mal, el motor humea, pierde fuerza y gasta más combustible.',
      maint: { label: 'Limpieza y calibración en banco', price: 35 },
      rebuild: { label: 'Reconstrucción completa', price: 110 }
    },
    pump: {
      name: 'Bomba de Inyección (Lineal / Rotativa / CP)', short: 'Bomba de inyección', icon: 'cog',
      perCylinder: false, unit: 'bomba',
      func: 'Es el corazón del sistema: toma el gasoil y lo presuriza para enviarlo a los inyectores. Una bomba descalibrada causa pérdida de potencia, humo y fallas de arranque.',
      maint: { label: 'Calibración en banco con probetas', price: 90 },
      rebuild: { label: 'Reparación / reconstrucción completa', price: 320 }
    },
    rail: {
      name: 'Riel Común y Sensor FRP', short: 'Riel común + FRP', icon: 'gauge',
      perCylinder: false, unit: 'riel',
      func: 'Tubo acumulador de alta presión que reparte el combustible a todos los inyectores por igual. El sensor FRP le informa a la computadora (ECU) la presión real en cada instante.',
      maint: { label: 'Limpieza y diagnóstico de presión', price: 40 },
      rebuild: { label: 'Válvula limitadora + sensor FRP', price: 140 }
    },
    turbo: {
      name: 'Turboalimentador', short: 'Turbo', icon: 'fan',
      perCylinder: false, unit: 'turbo',
      func: 'Aprovecha los gases de escape para empujar más aire al motor. Más aire significa combustión completa: más fuerza, menos humo y menor consumo.',
      maint: { label: 'Limpieza, inspección y balanceo', price: 70 },
      rebuild: { label: 'Reconstrucción de núcleo CHRA', price: 260 }
    },
    filter: {
      name: 'Filtros y Trampa de Agua', short: 'Filtros / trampa de agua', icon: 'filter',
      perCylinder: false, unit: 'conjunto',
      func: 'Retienen el agua y la suciedad del gasoil antes de que lleguen a la bomba. El agua es el enemigo número uno de los inyectores modernos.',
      maint: { label: 'Purga y cambio de elementos', price: 20 },
      rebuild: { label: 'Reparación de cabezal y sensor de agua', price: 65 }
    },
    lines: {
      name: 'Tuberías de Alta Presión', short: 'Tuberías alta presión', icon: 'spline',
      perCylinder: false, unit: 'juego',
      func: 'Tubos de acero que llevan el combustible presurizado desde la bomba hasta el riel o los inyectores. Una fisura o mala conexión hace perder presión y es peligrosa.',
      maint: { label: 'Prueba de fuga y limpieza', price: 25 },
      rebuild: { label: 'Fabricación / reemplazo del juego', price: 85 }
    },
    tank: {
      name: 'Tanque y Línea de Alimentación', short: 'Tanque y línea', icon: 'fuel',
      perCylinder: false, unit: 'sistema',
      func: 'Almacena el gasoil y lo envía por la línea de baja presión hacia la bomba. Sedimentos y óxido del tanque terminan dañando bomba e inyectores.',
      maint: { label: 'Limpieza de tanque y líneas', price: 45 },
      rebuild: { label: 'Reparación de bomba de transferencia', price: 120 }
    },
    governor: {
      name: 'Regulador / Gobernador', short: 'Regulador', icon: 'sliders-horizontal',
      perCylinder: false, unit: 'regulador',
      func: 'Controla cuánto combustible entrega la bomba según el acelerador y la carga del motor, manteniendo las RPM estables en el trabajo pesado.',
      maint: { label: 'Ajuste y calibración en banco', price: 60 },
      rebuild: { label: 'Reconstrucción del regulador', price: 180 }
    },
    valves: {
      name: 'Válvulas de Entrega', short: 'Válvulas de entrega', icon: 'circle-dot',
      perCylinder: true, unit: 'válvula',
      func: 'Salidas de la bomba, una por cilindro. Mantienen la presión residual en la tubería y evitan que el inyector gotee al cerrar.',
      maint: { label: 'Limpieza y prueba de estanqueidad', price: 8 },
      rebuild: { label: 'Reemplazo de válvula', price: 30 }
    },
    solenoid: {
      name: 'Solenoide / Conector Eléctrico', short: 'Solenoide', icon: 'zap',
      perCylinder: true, unit: 'inyector',
      func: 'Recibe la orden eléctrica de la computadora (ECU) para abrir el inyector en microsegundos. En los HEUI es el actuador que libera el aceite a alta presión.',
      maint: { label: 'Diagnóstico de resistencia e inductancia', price: 15 },
      rebuild: { label: 'Reemplazo de solenoide', price: 55 }
    },
    nozzle: {
      name: 'Tobera / Punta del Inyector', short: 'Tobera', icon: 'droplet',
      perCylinder: true, unit: 'tobera',
      func: 'La punta que convierte el gasoil en una niebla finísima dentro de la cámara de combustión. Sus orificios miden apenas centésimas de milímetro.',
      maint: { label: 'Limpieza por ultrasonido', price: 20 },
      rebuild: { label: 'Reemplazo de tobera', price: 60 }
    }
  },

  /* Visor 360° — 4 niveles de profundidad.
     x / y = posición del hotspot en % sobre la foto (2000 × 1125 px).
     focus = encuadre horizontal en móvil (0 = izquierda, 1 = derecha). */
  levels: [
    {
      id: 'exterior', num: '01', short: 'Exterior', tag: 'Tractor',
      title: 'Exterior Maquinaria Agrícola',
      subtitle: 'Tractor diésel · vista frontal 3/4',
      image: 'Fotos/diesel-tractor-front.jpg',
      alt: 'Tractor agrícola diésel verde en vista frontal tres cuartos',
      zoom: 'x1.0', focus: 0.5,
      desc: 'Empezamos por fuera. Bajo el capó de cada tractor trabaja un motor diésel de 4 a 6 cilindros que depende de una inyección precisa para rendir todo el día en el campo.',
      specs: [
        { value: '4–6', unit: 'cil.', label: 'Motor agrícola típico' },
        { value: '1.800', unit: 'bar', label: 'Presión de inyección' }
      ],
      hotspots: [
        { part: 'injector', x: 36.0, y: 37.3, where: 'Bajo el capó, sobre la culata del motor: hay un inyector por cada cilindro.' },
        { part: 'turbo', x: 43.5, y: 31.5, where: 'Al pie del tubo de escape vertical, montado sobre el múltiple de escape del motor.' },
        { part: 'pump', x: 46.5, y: 52.4, where: 'En el costado del bloque, detrás de las rejillas laterales, movida por los engranajes de distribución.' },
        { part: 'filter', x: 59.2, y: 53.3, where: 'Junto al tanque y la escalera de la cabina: aquí se purga a diario el agua del gasoil.' }
      ]
    },
    {
      id: 'perfil', num: '02', short: 'Perfil', tag: 'Camión',
      title: 'Perfil Carga Pesada',
      subtitle: 'Camión de carga · línea de combustible',
      image: 'Fotos/diesel-truck-side.jpg',
      alt: 'Camión de carga pesada blanco visto de perfil',
      zoom: 'x1.6', focus: 0.4,
      desc: 'De perfil se entiende el recorrido del gasoil: sale del tanque, pasa por los filtros, llega a la bomba bajo el capó y termina pulverizado en los inyectores.',
      specs: [
        { value: '6', unit: 'cil.', label: 'En línea · carga pesada' },
        { value: '2.000', unit: 'bar', label: 'Common Rail moderno' }
      ],
      hotspots: [
        { part: 'injector', x: 17.5, y: 52.0, where: 'Bajo el capó delantero, en la culata del motor (6 en línea en la mayoría de los camiones).' },
        { part: 'turbo', x: 24.7, y: 52.0, where: 'Detrás de la rejilla lateral del capó, conectado al múltiple de escape.' },
        { part: 'filter', x: 32.0, y: 64.9, where: 'En el chasis, delante del tanque: separa el agua antes de que llegue a la bomba.' },
        { part: 'tank', x: 39.5, y: 69.3, where: 'Tanque de aluminio entre los ejes: desde aquí sale la línea de baja presión hacia la bomba.' }
      ]
    },
    {
      id: 'motor', num: '03', short: 'Motor', tag: 'Interior',
      title: 'Interior del Motor',
      subtitle: 'Ubicación real de inyectores, bomba y turbo',
      image: 'Fotos/diesel-engine-bay.jpg',
      alt: 'Motor diésel de seis cilindros Common Rail sobre base metálica',
      zoom: 'x2.4', focus: 0.5,
      desc: 'Ya dentro del motor: así se ven en la vida real los inyectores en la culata, el riel común que los alimenta, la bomba de alta presión y el turbo.',
      specs: [
        { value: '±0.001', unit: 'mm', label: 'Tolerancia de calibración' },
        { value: '2.500', unit: 'bar', label: 'Presión máx. en el riel' }
      ],
      hotspots: [
        { part: 'injector', x: 52.5, y: 21.8, where: 'Insertados en la tapa de válvulas, uno por cilindro, recibiendo cada uno su tubo de alta presión.' },
        { part: 'rail', x: 67.8, y: 23.8, where: 'Tubo horizontal a lo largo de la culata; el sensor FRP va en su extremo con conector eléctrico.' },
        { part: 'lines', x: 51.5, y: 33.0, where: 'Suben desde la bomba hasta el riel común y del riel a cada inyector.' },
        { part: 'pump', x: 44.0, y: 42.7, where: 'En la parte delantera del bloque, movida por la distribución junto a las poleas.' },
        { part: 'turbo', x: 57.0, y: 44.4, where: 'Atornillado al múltiple de escape, a media altura del lado caliente del motor.' }
      ]
    },
    {
      id: 'despiece', num: '04', short: 'Despiece', tag: 'Rayos X',
      title: 'Despiece Bomba + Inyectores',
      subtitle: 'Bomba de inyección + 4 inyectores Common Rail / HEUI',
      image: 'Fotos/diesel-pump-system.jpg',
      alt: 'Despiece de bomba de inyección lineal con tuberías y cuatro inyectores Common Rail',
      zoom: 'x4.0', focus: 0.5,
      desc: 'Rayos X del sistema: la bomba con su regulador y válvulas de entrega, las tuberías de alta presión y los inyectores con su solenoide y tobera. Esto es lo que calibramos en el banco.',
      specs: [
        { value: '0.12', unit: 'mm', label: 'Orificio de tobera' },
        { value: '±2', unit: '%', label: 'Desviación de caudal permitida' }
      ],
      hotspots: [
        { part: 'governor', x: 19.0, y: 49.8, where: 'Carcasa trasera de la bomba, con la palanca del acelerador y el tope de máximo caudal.' },
        { part: 'valves', x: 34.5, y: 23.6, where: 'Racores superiores de la bomba: de aquí sale una tubería por cada cilindro.' },
        { part: 'pump', x: 40.0, y: 41.8, where: 'Cuerpo central de la bomba lineal, con un elemento de bombeo por cada cilindro.' },
        { part: 'lines', x: 50.0, y: 17.8, where: 'Tuberías de acero que unen cada válvula de entrega con su inyector.' },
        { part: 'solenoid', x: 45.0, y: 68.4, where: 'Conector negro en la parte superior de cada inyector, cableado a la computadora (ECU).' },
        { part: 'injector', x: 65.0, y: 71.0, where: 'Cuerpo del inyector: aloja la aguja, el resorte y la válvula de control.' },
        { part: 'nozzle', x: 82.0, y: 71.6, where: 'Extremo inferior del inyector, con arandela de cobre; entra directo a la cámara de combustión.' }
      ]
    }
  ],

  /* Servicios del laboratorio (tarjetas + modal técnico) */
  services: [
    {
      id: 'inyectores', num: '01', icon: 'syringe',
      title: 'Prueba y Reconstrucción de Inyectores',
      tag: 'COMMON RAIL / HEUI',
      image: 'Fotos/service-injectors.jpg',
      short: 'Diagnóstico, limpieza ultrasónica, prueba de fugas y caudal, reconstrucción y codificación.',
      from: 35, perCylinder: true, unit: 'inyector', time: '24–48 h',
      desc: 'Cada inyector se prueba en banco digital bajo condiciones reales de presión. Medimos su caudal de entrega y retorno, detectamos fugas y lo dejamos dentro de la tolerancia de fábrica.',
      steps: [
        { title: 'Recepción y diagnóstico', text: 'Identificamos el modelo, revisamos el estado externo y leemos el código de corrección (IMA / QR).' },
        { title: 'Limpieza por ultrasonido', text: 'Eliminamos carbón y barniz de la tobera y los conductos internos sin dañar la pieza.' },
        { title: 'Prueba de estanqueidad', text: 'Sometemos el inyector a alta presión para verificar que no gotee ni tenga fugas internas.' },
        { title: 'Caudal y retorno en banco', text: 'Medimos entrega en plena carga, ralentí y preinyección contra los valores del fabricante.' },
        { title: 'Reconstrucción', text: 'Reemplazamos tobera, válvula de control, sellos y arandelas según el diagnóstico.' },
        { title: 'Codificación y reporte', text: 'Generamos el nuevo código de corrección y entregamos el reporte de resultados del banco.' }
      ],
      chips: ['Bosch', 'Delphi', 'Denso', 'Siemens', 'HEUI Caterpillar']
    },
    {
      id: 'bombas', num: '02', icon: 'cog',
      title: 'Calibración de Bombas en Banco',
      tag: 'LINEALES · ROTATIVAS · CP',
      image: 'Fotos/service-pumps.jpg',
      short: 'Calibración con probetas cilindro por cilindro, avance, regulador y presión de alimentación.',
      from: 90, perCylinder: false, unit: 'bomba', time: '48–72 h',
      desc: 'Montamos la bomba en el banco de pruebas y la hacemos trabajar a distintas RPM, midiendo en probetas cuánto combustible entrega cada salida hasta igualarlas con precisión.',
      steps: [
        { title: 'Desarme e inspección', text: 'Revisamos elementos, levas, rodamientos y sellos para detectar desgaste.' },
        { title: 'Limpieza técnica', text: 'Lavado completo de la carcasa y componentes internos.' },
        { title: 'Reemplazo de componentes', text: 'Elementos de bombeo, válvulas de entrega y kit de sellos según el desgaste.' },
        { title: 'Montaje en banco', text: 'Acoplamos la bomba al banco y verificamos presión de alimentación.' },
        { title: 'Caudal en probetas', text: 'Igualamos la entrega de cada cilindro en ralentí, plena carga y arranque.' },
        { title: 'Avance, regulador y sellado', text: 'Ajustamos el punto de inyección y el regulador; sellamos y entregamos la hoja de calibración.' }
      ],
      chips: ['Lineales', 'Rotativas VE', 'Common Rail CP1 / CP3 / CP4', 'Bomba HEUI']
    },
    {
      id: 'turbos', num: '03', icon: 'fan',
      title: 'Reparación y Mantenimiento de Turbos',
      tag: 'NÚCLEO CHRA',
      image: 'Fotos/service-turbos.jpg',
      short: 'Inspección de juego axial y radial, reconstrucción del núcleo CHRA y balanceo dinámico.',
      from: 70, perCylinder: false, unit: 'turbo', time: '24–72 h',
      desc: 'Un turbo sano mejora la potencia y reduce el humo. Lo desarmamos, medimos sus holguras, reconstruimos el núcleo CHRA y lo balanceamos para que gire seguro a altas revoluciones.',
      steps: [
        { title: 'Inspección inicial', text: 'Medimos juego axial y radial del eje y revisamos fugas de aceite.' },
        { title: 'Desarme y limpieza', text: 'Separamos carcasas de admisión y escape, y limpiamos residuos de carbón.' },
        { title: 'Reconstrucción', text: 'Reemplazamos cojinetes, sellos, anillos y, si hace falta, eje y turbina.' },
        { title: 'Balanceo dinámico CHRA', text: 'Balanceamos el núcleo para eliminar vibraciones a alta velocidad.' },
        { title: 'Ajuste del actuador', text: 'Calibramos la válvula wastegate o la geometría variable (VGT).' },
        { title: 'Prueba final', text: 'Verificamos giro libre, holguras y entregamos con garantía.' }
      ],
      chips: ['Garrett', 'Holset', 'BorgWarner', 'IHI', 'Geometría variable']
    },
    {
      id: 'diagnostico', num: '04', icon: 'cpu',
      title: 'Diagnóstico Computarizado de Inyección',
      tag: 'ESCÁNER + BANCO DIGITAL',
      image: 'Fotos/service-diagnostics.jpg',
      short: 'Lectura de códigos, datos en vivo, balance de cilindros y prueba de retorno en sitio.',
      from: 25, perCylinder: false, unit: 'diagnóstico', time: '1–2 h',
      desc: 'Antes de desmontar, diagnosticamos. Conectamos el escáner a la computadora del motor y medimos la presión del riel y la corrección de cada inyector para saber exactamente qué falla.',
      steps: [
        { title: 'Lectura de la ECU', text: 'Leemos códigos de falla activos e históricos del motor.' },
        { title: 'Datos en vivo', text: 'Presión de riel deseada vs. real, temperatura, carga y correcciones de inyectores.' },
        { title: 'Balance de cilindros', text: 'Identificamos qué cilindro trabaja menos o más que el resto.' },
        { title: 'Prueba de retorno', text: 'Medimos el retorno de cada inyector para detectar desgaste interno.' },
        { title: 'Informe sin compromiso', text: 'Te explicamos el resultado en palabras claras y te damos un presupuesto exacto.' }
      ],
      chips: ['Escáner multimarca', 'Datos en vivo', 'Prueba de retorno', 'Informe impreso']
    }
  ],

  brands: ['JOHN DEERE', 'CATERPILLAR', 'MACK', 'BOSCH', 'DELPHI', 'DENSO', 'CUMMINS', 'NEW HOLLAND', 'MASSEY FERGUSON']
};
