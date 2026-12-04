/* Antena Lanzamiento — Contratos de la industria musical (México).
   Modelos de referencia redactados por Antena Studio. No sustituyen la asesoría de un abogado.
   Marcadores: {campo} = dato del formulario · {A} {B} {C} = nombre corto de cada parte · {A_nombre} = nombre completo.
   Tipos de campo: t texto · x texto largo · m dinero (MXN, con letra) · n número · p porcentaje · f fecha · s:Opción 1|Opción 2 lista. */
window.CONTRATOS = {
  version: '2026.12.1',
  cats: [
    ['grabacion', 'Grabación y producción', 'Estudio, productores, músicos de sesión y entrega de másters.'],
    ['disquera', 'Sellos y distribución', 'Contratos discográficos, licencias de máster y distribución digital.'],
    ['edicion', 'Composición y edición', 'Editoras, cesiones, licencias de obra y reparto entre autores.'],
    ['medios', 'Sincronización y medios', 'Cine, TV, publicidad, videojuegos, streaming y obras por encargo.'],
    ['representacion', 'Representación', 'Management y agencias de contratación.'],
    ['shows', 'Shows y eventos', 'Presentaciones en vivo, riders, producción técnica y patrocinios.'],
    ['imagen', 'Imagen y promoción', 'Uso de imagen y voz, foto y video, promoción digital y mercancía.'],
    ['negocio', 'Negocio y acuerdos', 'Bandas, colaboraciones, servicios, pagos, menores y confidencialidad.']
  ],
  comunes: {
    ia: ['INTELIGENCIA ARTIFICIAL', 'Ninguna de LAS PARTES podrá utilizar la voz, la imagen, el estilo interpretativo, las obras o las grabaciones relacionadas con este contrato para entrenar, alimentar o ajustar sistemas de inteligencia artificial, ni para generar clones, réplicas o imitaciones identificables de la voz o la imagen de cualquier persona que participe, sin su autorización previa, expresa y por escrito, en la que se precisen el uso concreto, el plazo y la remuneración, conforme a la Ley Federal del Derecho de Autor y la Ley Federal del Trabajo, reformadas en mayo de 2026. Se permite el uso de herramientas tecnológicas de apoyo a la producción (edición, afinación, separación de pistas, limpieza de audio, mezcla o masterización) siempre que no generen réplicas identificables ni contenidos que sustituyan a la persona.'],
    morales: ['DERECHOS MORALES', 'LAS PARTES reconocen que los derechos morales de los autores y de los artistas intérpretes o ejecutantes son inalienables, imprescriptibles, irrenunciables e inembargables. Nada de lo pactado en este contrato implica renuncia a ellos, en particular al derecho de ser reconocidos como autores o intérpretes y de oponerse a cualquier deformación o mutilación de su obra o interpretación que cause demérito o perjuicio a su reputación.'],
    registro: ['INSCRIPCIÓN EN INDAUTOR', 'Para que surta efectos frente a terceros, este contrato podrá inscribirse en el Registro Público del Derecho de Autor del Instituto Nacional del Derecho de Autor (INDAUTOR). Cualquiera de LAS PARTES podrá solicitar la inscripción, y los derechos que cause el trámite correrán a cargo de quien la solicite, salvo pacto en contrario. LAS PARTES se obligan a firmar los documentos que el Instituto requiera para ese fin.'],
    auditoria: ['ESTADOS DE CUENTA Y REVISIÓN', '[[pagador]] entregará a [[receptor]] estados de cuenta [[periodo]] dentro de los treinta días naturales siguientes al cierre de cada periodo, con el detalle de los ingresos recibidos por plataforma, territorio y concepto, y de las deducciones aplicadas, junto con el pago correspondiente. [[receptor]] podrá objetar cualquier estado de cuenta dentro de los doce meses siguientes a su recepción y, una vez por año calendario y con aviso de treinta días, revisar por sí o por medio de un contador los registros relacionados con este contrato, a su costa. Si la revisión muestra diferencias mayores al cinco por ciento en su contra, [[pagador]] cubrirá además el costo razonable de la revisión.'],
    fuerza: ['CASO FORTUITO Y FUERZA MAYOR', 'Ninguna de LAS PARTES será responsable por el incumplimiento causado por caso fortuito o fuerza mayor, como desastres naturales, emergencias sanitarias, disposiciones de autoridad, fallas generales de servicios o hechos de violencia que impidan cumplir. La parte afectada lo avisará por escrito en cuanto le sea posible y LAS PARTES buscarán de buena fe reprogramar las obligaciones. Si el impedimento dura más de treinta días naturales, cualquiera podrá dar por terminado el contrato sin responsabilidad, con la devolución proporcional de las cantidades pagadas por servicios no prestados.'],
    confidencial: ['CONFIDENCIALIDAD', 'LAS PARTES mantendrán en reserva la información que conozcan con motivo de este contrato y que no sea pública, como montos, estrategias, material inédito, archivos de trabajo, datos de contacto y fechas de lanzamiento, y solo la usarán para cumplir este contrato. Esta obligación seguirá vigente durante dos años después de su terminación y no aplica a la información que deba revelarse por mandato de autoridad.'],
    impuestos: ['IMPUESTOS Y FACTURACIÓN', 'Las cantidades pactadas en este contrato no incluyen el Impuesto al Valor Agregado, que se trasladará cuando proceda. Cada parte cubrirá los impuestos que le correspondan. Los pagos se harán contra la entrega del Comprobante Fiscal Digital por Internet (CFDI) respectivo y, cuando quien pague sea persona moral y quien cobre persona física, se aplicarán las retenciones de impuestos que establezcan las leyes fiscales vigentes. Los pagos podrán hacerse por transferencia electrónica a la cuenta que la parte que cobra indique por escrito.'],
    indep: ['RELACIÓN ENTRE LAS PARTES', 'Este contrato es de naturaleza civil o mercantil y no crea relación laboral, de sociedad ni de asociación entre LAS PARTES. Cada una actúa con independencia, con sus propios medios y personal, y es la única responsable de las obligaciones laborales, fiscales y de seguridad social respecto de las personas que contrate.'],
    promo: ['USO DE NOMBRE E IMAGEN', '[[quien]] autoriza a [[aquien]] a utilizar su nombre artístico, su imagen aprobada y su biografía únicamente para identificar y promover [[que]], durante la vigencia de este contrato y en los medios relacionados con ese fin, incluidas plataformas digitales y redes sociales. Cualquier otro uso, en particular publicitario o comercial para terceros, requerirá autorización por escrito y, en su caso, remuneración adicional.'],
    notificaciones: ['NOTIFICACIONES', 'Los avisos relacionados con este contrato se harán por escrito y se enviarán a los domicilios o correos electrónicos señalados en las declaraciones. Los avisos por correo electrónico surtirán efectos el día hábil siguiente a su envío, siempre que exista constancia de recepción o respuesta. Cualquier cambio de domicilio o correo deberá avisarse con cinco días hábiles de anticipación; mientras tanto, los avisos enviados a los datos anteriores serán válidos.'],
    datos: ['DATOS PERSONALES', 'LAS PARTES tratarán los datos personales que se compartan con motivo de este contrato solo para cumplirlo, conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares vigente, y se comprometen a protegerlos con medidas de seguridad razonables y a no transferirlos a terceros sin consentimiento, salvo cuando la ley lo permita o una autoridad lo requiera.'],
    cesion: ['CESIÓN DEL CONTRATO', 'Ninguna de LAS PARTES podrá ceder o transferir los derechos y obligaciones de este contrato sin el consentimiento previo y por escrito de la otra, salvo que en el propio contrato se disponga algo distinto.'],
    totalidad: ['TOTALIDAD, MODIFICACIONES Y FIRMA', 'Este contrato y sus anexos contienen el acuerdo completo de LAS PARTES y sustituyen cualquier acuerdo previo sobre el mismo objeto. Solo podrá modificarse por escrito firmado por ambas. Si alguna cláusula resultara inválida, las demás conservarán su validez. LAS PARTES podrán firmarlo de forma autógrafa o con firma electrónica, y reconocen que la versión firmada electrónicamente tendrá la misma validez que la firmada en papel.'],
    controversias: ['SOLUCIÓN DE CONTROVERSIAS Y JURISDICCIÓN', 'LAS PARTES procurarán resolver de buena fe cualquier diferencia mediante negociación directa durante quince días naturales. En los asuntos relacionados con derechos de autor o derechos conexos podrán acudir al procedimiento de avenencia ante el Instituto Nacional del Derecho de Autor, o a mediación o arbitraje si así lo acuerdan. Para la interpretación y cumplimiento de este contrato se someten a las leyes de los Estados Unidos Mexicanos y a la jurisdicción de los tribunales competentes de {jurisdiccion}, y renuncian a cualquier otro fuero que pudiera corresponderles por su domicilio presente o futuro.']
  },
  finales: ['notificaciones', 'datos', 'cesion', 'totalidad', 'controversias'],
  lista: []
};
(() => {
const L = window.CONTRATOS.lista;

L.push({ id: 'estudio', cat: 'grabacion', t: 'Contrato de servicios de estudio de grabación',
  d: 'Renta de estudio por horas o por proyecto: tarifas, apartado, cancelaciones, archivos y respaldo.',
  partes: [['A', 'EL ESTUDIO', 'estudio'], ['B', 'EL CLIENTE', 'artista']],
  campos: [
    ['proyecto', 'Proyecto', 't', '{titulo}', 'Nombre del sencillo, EP o álbum.'],
    ['servicios', 'Servicios incluidos', 'x', 'grabación, edición, mezcla y masterización', 'Lo que hará el estudio.'],
    ['modalidad', 'Forma de cobro', 's:por hora|por jornada|por proyecto cerrado', 'por proyecto cerrado'],
    ['tarifa', 'Tarifa o precio del proyecto', 'm', '', 'Sin IVA.'],
    ['jornada', 'Horas por jornada', 'n', '8'],
    ['anticipo', 'Anticipo para apartar', 'p', '50'],
    ['fechas', 'Fechas o periodo de sesiones', 't', ''],
    ['cancelacion', 'Aviso mínimo para cancelar sin cargo (horas)', 'n', '48'],
    ['revisiones', 'Rondas de cambios de mezcla incluidas', 'n', '2'],
    ['guarda', 'Tiempo que el estudio guarda los archivos (meses)', 'n', '12'],
    ['hora_extra', 'Costo por hora adicional', 'm', '']
  ],
  cl: [
    ['OBJETO', '{A} prestará a {B} los servicios de {servicios} para el proyecto «{proyecto}», con sus instalaciones, equipo y personal técnico, en las fechas que acuerden LAS PARTES ({fechas}).'],
    ['PRECIO Y FORMA DE PAGO', '{B} pagará a {A} {tarifa} {modalidad}. Para apartar las fechas, {B} entregará un anticipo del {anticipo} del precio estimado; el saldo se cubrirá antes de la entrega de los archivos finales. Cuando el cobro sea por hora o por jornada, la jornada se entiende de {jornada} horas y el tiempo adicional se cobrará a razón de {hora_extra} por hora o fracción mayor de quince minutos.'],
    ['CANCELACIONES Y RETRASOS', 'Si {B} cancela o cambia una sesión con menos de {cancelacion} horas de anticipación, {A} podrá cobrar el cincuenta por ciento del tiempo apartado o descontarlo del anticipo. El tiempo de espera por retrasos de {B} o de sus músicos cuenta como tiempo de estudio. Si {A} cancela por causas propias, reprogramará la sesión sin costo o devolverá el anticipo correspondiente.'],
    ['REVISIONES Y APROBACIÓN', 'El precio incluye {revisiones} rondas de cambios de mezcla solicitadas por escrito. Los cambios adicionales o los que impliquen regrabar se cobrarán como tiempo de estudio. Se entenderá que {B} aprueba el trabajo cuando lo confirme por escrito o cuando no envíe comentarios dentro de los diez días naturales siguientes a la entrega.'],
    ['ENTREGA DE ARCHIVOS', 'Una vez pagado el total, {A} entregará en formato digital el máster final en alta resolución (WAV de 24 bits o el formato que acuerden), su versión para plataformas y, si se pidieron, los stems o pistas separadas. Las sesiones abiertas del programa de grabación son herramientas de trabajo de {A}; su entrega se cotizará por separado, salvo que se haya incluido en los servicios.'],
    ['TITULARIDAD DE LAS GRABACIONES', 'Una vez cubierto el precio total, {B} será titular de los derechos de productor de fonograma sobre las grabaciones del proyecto, sin perjuicio de los derechos de autor de los compositores ni de los derechos de los artistas intérpretes y ejecutantes que participen. Mientras exista saldo pendiente, {B} no podrá distribuir ni explotar las grabaciones.'],
    ['CRÉDITOS', '{B} se compromete a dar crédito a {A} como estudio de grabación, así como a los ingenieros y productores que participen, en los metadatos de distribución, en las plataformas que lo permitan y en los materiales impresos o digitales del proyecto.'],
    ['RESPALDO Y CUSTODIA', '{A} hará copias de seguridad razonables durante el proyecto y conservará los archivos durante {guarda} meses contados a partir de la entrega; después podrá borrarlos sin responsabilidad. {B} es responsable de guardar sus copias. {A} no responde por la pérdida de información causada por fallas ajenas a su control, pero hará lo razonable para recuperarla.'],
    ['USO DE LAS INSTALACIONES', '{B} y sus acompañantes respetarán el reglamento del estudio y responderán por los daños que causen al equipo o a las instalaciones por uso indebido. {A} no es responsable por objetos personales, instrumentos o equipo de {B} que se dejen en el estudio.'],
    ['@ia'],
    ['MATERIAL DE TERCEROS', '{B} declara que cuenta con las autorizaciones necesarias para usar las obras, muestras (samples), pistas o grabaciones de terceros que lleve al estudio, y libera a {A} de cualquier reclamación por ese concepto.'],
    ['USO PROMOCIONAL', '{A} podrá mencionar el proyecto en su portafolio y redes sociales, y publicar fragmentos de hasta treinta segundos o fotografías de las sesiones, una vez que el proyecto se haya lanzado o con autorización previa de {B}.', { opc: true }],
    ['@impuestos'], ['@indep']
  ],
  notas: ['Agrega como anexo tu lista de precios o la cotización firmada.', 'Si el cliente es una empresa, recuerda que podrá retener impuestos según tu régimen fiscal.'] });

L.push({ id: 'produccion', cat: 'grabacion', t: 'Contrato de producción musical (artista y productor)',
  d: 'El productor crea la producción de una o varias canciones a cambio de honorarios y, en su caso, regalías (“puntos”).',
  partes: [['A', 'EL PRODUCTOR', 'estudio'], ['B', 'EL ARTISTA', 'artista']],
  campos: [
    ['canciones', 'Canciones a producir', 'x', '{titulo}'],
    ['alcance', 'Alcance de la producción', 'x', 'preproducción, arreglos, dirección de sesiones, programación, grabación de instrumentos, edición y mezcla'],
    ['honorarios', 'Honorarios por canción', 'm', ''],
    ['anticipo', 'Anticipo a la firma', 'p', '50'],
    ['regalia', 'Regalía del productor (sobre ingresos netos del máster)', 'p', '3'],
    ['recuperable', 'Honorarios frente a las regalías', 's:se descontarán de las regalías antes de pagarlas|no se descontarán de las regalías', 'se descontarán de las regalías antes de pagarlas'],
    ['entrega', 'Fecha estimada de entrega', 'f', ''],
    ['credito', 'Crédito del productor', 't', 'Producido por {A_nombre}'],
    ['participa_autoria', 'Participación del productor en la composición', 's:no participa como autor de las obras|participa como coautor, en los porcentajes del acuerdo de coautoría firmado por separado', 'no participa como autor de las obras']
  ],
  cl: [
    ['OBJETO', '{A} prestará a {B} sus servicios de producción musical para las siguientes canciones: {canciones}. Los servicios comprenden {alcance}.'],
    ['DIRECCIÓN ARTÍSTICA Y APROBACIONES', '{A} propondrá la dirección sonora y {B} tendrá la decisión final sobre el resultado artístico. LAS PARTES acordarán por escrito los músicos, el estudio y el presupuesto de cada canción. Los costos de terceros (estudio, músicos de sesión, renta de equipo, viáticos) no están incluidos en los honorarios y serán cubiertos por {B}, salvo pacto distinto por escrito.'],
    ['HONORARIOS', '{B} pagará a {A} {honorarios} por cada canción producida: el {anticipo} a la firma de este contrato y el resto a la entrega de la mezcla final aprobada.'],
    ['REGALÍAS DEL PRODUCTOR', 'Además de los honorarios, {B} pagará a {A} una regalía equivalente al {regalia} de los ingresos netos que reciba por la explotación de los másters producidos, en cualquier medio, incluidos streaming, descargas, ventas físicas, sincronizaciones y uso en redes sociales. Se entiende por ingresos netos lo efectivamente cobrado por {B} de su distribuidora o sello, menos impuestos retenidos y comisiones directas de distribución. Los honorarios pagados {recuperable}. {B} podrá instruir a su distribuidora o sello para pagar directamente a {A} mediante una carta de dirección.'],
    ['@auditoria', { pagador: '{B}', receptor: '{A}', periodo: 'semestrales' }],
    ['TITULARIDAD', 'Cubiertos los honorarios, {B} será titular de los derechos sobre los másters producidos, sujeto a las regalías pactadas. En cuanto a la composición, {A} {participa_autoria}. Los derechos de autor de las obras pertenecen a sus autores, conforme a la Ley Federal del Derecho de Autor.'],
    ['ENTREGA', '{A} entregará las mezclas finales a más tardar el {entrega}, siempre que {B} cumpla a tiempo con las grabaciones, aprobaciones y pagos a su cargo. Los retrasos de {B} recorrerán la fecha de entrega.'],
    ['CRÉDITOS', '{B} dará a {A} el crédito «{credito}» en todos los metadatos de distribución, en las plataformas que lo permitan, en los materiales gráficos y en las publicaciones de lanzamiento.'],
    ['GARANTÍAS', '{A} garantiza que su aportación es original y que no infringe derechos de terceros; en caso de usar muestras (samples) o bibliotecas de sonidos, informará a {B} y verificará que su licencia permita el uso comercial. {B} garantiza que tiene derecho a grabar y explotar las canciones.'],
    ['TERMINACIÓN', 'Cualquiera de LAS PARTES podrá terminar este contrato por incumplimiento de la otra si no se corrige dentro de los quince días naturales siguientes a su aviso por escrito. En caso de terminación, {B} pagará los trabajos realizados hasta esa fecha y {A} entregará lo producido. Las regalías se pagarán sobre los másters que se terminen y se lancen con la participación de {A}.'],
    ['@morales'], ['@ia'], ['@impuestos'], ['@indep']
  ],
  notas: ['Una regalía de productor común en el mercado independiente va del 2% al 5% de los ingresos netos del máster.', 'Si el productor también compone, firmen además el acuerdo de coautoría (split sheet).'] });

L.push({ id: 'carta-regalias', cat: 'grabacion', t: 'Carta de dirección de regalías del productor',
  d: 'Instrucción del artista a su distribuidora o sello para pagar directamente al productor su porcentaje.',
  partes: [['A', 'EL ARTISTA', 'artista'], ['B', 'EL PRODUCTOR', 'estudio'], ['C', 'LA DISTRIBUIDORA']],
  campos: [
    ['canciones', 'Canciones y códigos ISRC', 'x', '{titulo}'],
    ['porcentaje', 'Porcentaje a favor del productor', 'p', '3'],
    ['contrato', 'Contrato del artista con la distribuidora o sello (nombre y fecha)', 't', ''],
    ['desde', 'Aplica a ingresos generados desde', 'f', '']
  ],
  carta: true,
  cl: [
    ['INSTRUCCIÓN DE PAGO', 'Por medio de la presente, {A} instruye de manera irrevocable a {C} para que, respecto de los ingresos que le correspondan por la explotación de las grabaciones siguientes: {canciones}, pague directamente a {B} el {porcentaje} de lo que {A} deba recibir conforme al contrato {contrato}, por ingresos generados a partir del {desde}.'],
    ['DIVISIÓN EN PLATAFORMA', 'Si {C} cuenta con una función de división automática de regalías (splits), bastará con dar de alta a {B} con el porcentaje indicado. En caso contrario, {C} hará el pago a la cuenta que {B} indique por escrito, con el estado de cuenta correspondiente.'],
    ['EFECTOS', 'Los pagos que haga {C} a {B} conforme a esta carta liberan a {C} frente a {A} por esas cantidades. Esta instrucción solo podrá revocarse con la firma de {A} y de {B}.']
  ],
  notas: ['Varias distribuidoras digitales permiten configurar los splits dentro de su plataforma; esta carta deja constancia por escrito.'] });

L.push({ id: 'sesion', cat: 'grabacion', t: 'Contrato de músico o vocalista de sesión',
  d: 'Participación por pago único en una grabación, sin regalías, con cesión de los derechos de la interpretación grabada.',
  partes: [['A', 'EL CONTRATANTE', 'artista'], ['B', 'EL INTÉRPRETE']],
  campos: [
    ['rol', 'Participación', 't', 'guitarra eléctrica', 'Instrumento, coros, voz principal, arreglo…'],
    ['canciones', 'Canciones', 'x', '{titulo}'],
    ['fecha_sesion', 'Fecha y lugar de la sesión', 't', ''],
    ['pago', 'Pago total', 'm', ''],
    ['credito', 'Crédito', 't', ''],
    ['usos', 'Usos autorizados de la grabación', 'x', 'distribución digital y física, streaming, redes sociales, videos musicales y promoción del lanzamiento'],
    ['sinc', 'Sincronización en cine, TV o publicidad', 's:incluida en el pago|requiere pago adicional', 'incluida en el pago']
  ],
  cl: [
    ['OBJETO', '{B} interpretará {rol} en las canciones {canciones}, en la sesión de grabación programada para {fecha_sesion}, siguiendo la dirección artística de {A} o de su productor.'],
    ['PAGO', '{A} pagará a {B} la cantidad única de {pago} por su participación, al concluir la sesión o dentro de los cinco días hábiles siguientes. Este pago incluye ensayos razonables y las tomas necesarias durante la sesión pactada; las sesiones adicionales se pagarán en proporción.'],
    ['DERECHOS SOBRE LA INTERPRETACIÓN', '{B} autoriza a {A}, en su calidad de productor del fonograma, la fijación, reproducción, distribución, puesta a disposición y comunicación pública de su interpretación grabada, para los siguientes usos: {usos}, en todo el mundo y por el plazo máximo permitido por la ley. Sincronización en obras audiovisuales o publicidad: {sinc}. Estos derechos se otorgan a título oneroso a cambio del pago pactado.'],
    ['DERECHOS QUE CONSERVA EL INTÉRPRETE', 'Lo anterior no afecta los derechos de remuneración que la ley reconoce a los artistas intérpretes y ejecutantes por la comunicación pública de fonogramas, que {B} podrá cobrar a través de la sociedad de gestión colectiva correspondiente (ANDI en México). {A} incluirá a {B} en los registros e informes que esas sociedades requieran.'],
    ['CRÉDITO', '{A} dará a {B} el crédito «{credito}» en los metadatos y créditos de las plataformas que lo permitan.'],
    ['NO AUTORÍA', 'LAS PARTES reconocen que la participación de {B} es como intérprete y no lo convierte en coautor de las obras, salvo que se firme por escrito un acuerdo de coautoría.'],
    ['@ia'], ['@confidencial'], ['@impuestos'], ['@indep']
  ],
  notas: ['La reforma de mayo de 2026 exige autorización expresa para cualquier uso de la voz o imagen del intérprete mediante IA; la cláusula ya lo contempla.'] });

L.push({ id: 'servicios-tecnicos', cat: 'grabacion', t: 'Contrato de servicios técnicos (ingeniero, asistente o consultor)',
  d: 'Ingeniería de grabación, mezcla, masterización, asistencia de producción o asesoría musical por honorarios.',
  partes: [['A', 'EL CLIENTE', 'estudio'], ['B', 'EL TÉCNICO']],
  campos: [
    ['servicio', 'Servicio', 's:ingeniería de grabación|mezcla|masterización|asistencia de producción|asesoría y dirección musical|edición y afinación', 'mezcla'],
    ['proyecto', 'Proyecto', 't', '{titulo}'],
    ['honorarios', 'Honorarios', 'm', ''],
    ['forma', 'Base del cobro', 's:por canción|por proyecto|por hora|por jornada', 'por canción'],
    ['plazo', 'Plazo de entrega', 't', '10 días hábiles por canción'],
    ['revisiones', 'Revisiones incluidas', 'n', '2'],
    ['credito', 'Crédito', 't', '']
  ],
  cl: [
    ['OBJETO', '{B} prestará a {A} servicios de {servicio} para el proyecto «{proyecto}», con sus conocimientos y, en su caso, su propio equipo, conforme a las indicaciones técnicas y artísticas que reciba.'],
    ['HONORARIOS', '{A} pagará a {B} {honorarios} {forma}, dentro de los cinco días hábiles siguientes a la entrega aceptada. El precio incluye {revisiones} rondas de revisión; las adicionales se cotizarán aparte.'],
    ['ENTREGA', '{B} entregará los archivos en el formato y la resolución acordados, en un plazo de {plazo}, contado desde que reciba completos los materiales necesarios.'],
    ['RESULTADOS DEL TRABAJO', 'Los resultados del servicio (mezclas, ediciones, másters) pertenecen a {A} o a quien este indique, una vez pagados los honorarios. {B} no adquiere derechos sobre las obras ni sobre las grabaciones, ni regalías, salvo pacto por escrito.'],
    ['CRÉDITO', '{A} procurará que se otorgue a {B} el crédito «{credito}» en los metadatos y créditos del lanzamiento.'],
    ['@confidencial'], ['@ia'], ['@impuestos'], ['@indep']
  ] });

L.push({ id: 'entrega-masters', cat: 'grabacion', t: 'Constancia de entrega y recepción de másters',
  d: 'Acta de entrega de los archivos finales: qué se entrega, en qué formato y desde cuándo corren los plazos.',
  partes: [['A', 'QUIEN ENTREGA', 'estudio'], ['B', 'QUIEN RECIBE', 'artista']],
  campos: [
    ['contrato_base', 'Contrato con el que se relaciona (nombre y fecha)', 't', ''],
    ['material', 'Material entregado', 'x', 'Máster final WAV 24 bits/48 kHz; versión para plataformas; versión instrumental; stems por grupo de instrumentos'],
    ['titulos', 'Canciones, autores e ISRC', 'x', '{titulo}'],
    ['medio', 'Medio de entrega', 't', 'enlace de descarga en la nube'],
    ['fecha_entrega', 'Fecha de entrega', 'f', '']
  ],
  carta: true,
  cl: [
    ['ENTREGA', 'En esta fecha, {A} entrega a {B}, mediante {medio}, el siguiente material: {material}, correspondiente a: {titulos}.'],
    ['RECEPCIÓN', '{B} confirma que recibió el material completo y que pudo abrirlo y reproducirlo correctamente. Cualquier falla técnica deberá reportarse dentro de los cinco días hábiles siguientes; después de ese plazo se entenderá que la entrega fue a satisfacción.'],
    ['EFECTOS', 'Esta constancia forma parte del contrato {contrato_base}. A partir del {fecha_entrega} comienzan a correr los plazos de lanzamiento, pago y promoción pactados en ese contrato.']
  ] });

L.push({ id: 'fabricacion', cat: 'grabacion', t: 'Contrato de fabricación de discos y formatos físicos',
  d: 'Encargo de vinilos, CD o casetes: especificaciones, prueba de prensado, plazos, merma y entrega.',
  partes: [['A', 'EL CLIENTE', 'artista'], ['B', 'EL FABRICANTE']],
  campos: [
    ['formato', 'Formato', 's:vinil 12 pulgadas|vinil 7 pulgadas|CD|casete', 'vinil 12 pulgadas'],
    ['cantidad', 'Cantidad de piezas', 'n', '300'],
    ['especificaciones', 'Especificaciones', 'x', 'vinil negro de 180 g, etiqueta impresa a color, funda interior y portada impresa'],
    ['precio', 'Precio total', 'm', ''],
    ['anticipo', 'Anticipo', 'p', '50'],
    ['plazo', 'Plazo de fabricación (días hábiles desde la aprobación de la prueba)', 'n', '60'],
    ['merma', 'Variación aceptada en cantidad', 'p', '5'],
    ['entrega_lugar', 'Lugar de entrega', 't', '']
  ],
  cl: [
    ['OBJETO', '{B} fabricará para {A} {cantidad} piezas en formato {formato}, con las siguientes especificaciones: {especificaciones}, a partir del audio y el arte que {A} le entregue.'],
    ['MATERIALES DE {A}', '{A} entregará el audio masterizado específicamente para el formato y los archivos de arte conforme a las plantillas de {B}, y declara que cuenta con los derechos y licencias necesarios sobre las grabaciones, las obras y el arte, incluidas las licencias de reproducción de las obras musicales que correspondan.'],
    ['PRUEBA Y APROBACIÓN', 'Antes de la producción, {B} enviará a {A} una prueba de audio (prueba de prensado o equivalente) y una prueba de color del arte. La producción iniciará solo con la aprobación por escrito de {A}. Cada prueba adicional por cambios de {A} tendrá el costo que indique {B}.'],
    ['PRECIO Y PAGO', 'El precio total es de {precio}. {A} pagará un anticipo del {anticipo} y el saldo antes del envío.'],
    ['PLAZO Y ENTREGA', '{B} entregará el pedido en {entrega_lugar} dentro de los {plazo} días hábiles siguientes a la aprobación de las pruebas. Por la naturaleza del proceso, se acepta una variación del {merma} en la cantidad entregada, que se ajustará en el precio.'],
    ['CALIDAD Y RECLAMACIONES', '{A} revisará el pedido dentro de los diez días hábiles siguientes a la entrega. {B} repondrá sin costo las piezas con defectos de fabricación reportados en ese plazo con evidencia.'],
    ['@fuerza'], ['@impuestos'], ['@indep']
  ] });

L.push({ id: 'discografico', cat: 'disquera', t: 'Contrato discográfico (artista y sello)',
  d: 'Contrato exclusivo con un sello independiente: grabaciones, inversión, regalías de streaming, plazo y reversión.',
  partes: [['A', 'EL SELLO'], ['B', 'EL ARTISTA', 'artista']],
  campos: [
    ['compromiso', 'Compromiso de grabación', 't', 'un álbum de al menos 8 canciones o 4 sencillos'],
    ['plazo', 'Plazo inicial (años)', 'n', '2'],
    ['opciones', 'Opciones de extensión a favor del sello', 'n', '1'],
    ['territorio', 'Territorio', 't', 'todo el mundo'],
    ['anticipo', 'Anticipo recuperable', 'm', ''],
    ['presupuesto', 'Presupuesto de grabación y promoción por lanzamiento', 'm', ''],
    ['regalia', 'Participación del artista en ingresos netos', 'p', '50'],
    ['vigencia_derechos', 'Años que el sello explota los másters después del plazo', 'n', '7'],
    ['minimo', 'Plazo máximo para lanzar cada grabación entregada (meses)', 'n', '6']
  ],
  decl: { A: ['Que se dedica a la producción, edición y comercialización de fonogramas.'] },
  cl: [
    ['OBJETO Y EXCLUSIVIDAD', '{B} grabará en exclusiva para {A}, durante el plazo de este contrato, el siguiente compromiso: {compromiso}, en el territorio de {territorio}. Durante ese plazo {B} no grabará como artista principal para otros sellos, pero podrá participar como invitado en grabaciones de terceros con aviso previo a {A}.'],
    ['PLAZO', 'El plazo inicial es de {plazo} años contados desde la firma o hasta la entrega del compromiso, lo que ocurra después. {A} podrá extenderlo hasta {opciones} periodo(s) adicional(es) de igual duración, avisándolo por escrito antes de su vencimiento y con un nuevo compromiso de grabación acordado por LAS PARTES.'],
    ['INVERSIÓN', '{A} invertirá por cada lanzamiento hasta {presupuesto} en grabación, video y promoción, conforme a un presupuesto que aprobarán ambas partes. {A} entregará a {B} un anticipo de {anticipo}. El anticipo y los costos de grabación serán recuperables únicamente de las regalías de {B} y nunca serán exigibles como deuda personal.'],
    ['REGALÍAS', '{A} pagará a {B} el {regalia} de los ingresos netos que reciba por la explotación de los másters en cualquier medio (streaming, descargas, venta física, sincronización, plataformas de video y redes sociales). Ingresos netos son las cantidades efectivamente cobradas por {A}, menos las comisiones de distribución, los impuestos retenidos y los costos recuperables previamente aprobados.'],
    ['@auditoria', { pagador: '{A}', receptor: '{B}', periodo: 'semestrales' }],
    ['TITULARIDAD Y PLAZO DE EXPLOTACIÓN', '{A} será productor y titular de los derechos sobre los másters grabados conforme a este contrato durante el plazo del contrato y {vigencia_derechos} años más. Al terminar ese periodo, los derechos sobre los másters revertirán a {B}, quien podrá explotarlos libremente.'],
    ['OBLIGACIÓN DE LANZAR', '{A} lanzará cada grabación aceptada dentro de los {minimo} meses siguientes a su entrega. Si no lo hace, {B} podrá pedirlo por escrito y, si en los sesenta días siguientes no se lanza, los derechos sobre esa grabación revertirán a {B}.'],
    ['DIRECCIÓN ARTÍSTICA', 'Las canciones, productores, portadas, videos y fechas de lanzamiento se acordarán entre LAS PARTES. {A} no podrá alterar las grabaciones, combinarlas en recopilaciones ni licenciarlas para usos políticos, religiosos o publicitarios sin el consentimiento de {B}.'],
    ['OBRAS MUSICALES', 'Este contrato no transmite a {A} derechos sobre las obras musicales de {B}; los derechos de autor y de edición se regirán por contratos separados y por las sociedades de gestión colectiva correspondientes.'],
    ['@promo', { quien: '{B}', aquien: '{A}', que: 'los másters y lanzamientos de este contrato' }],
    ['CANALES Y CONTENIDO DIGITAL', 'Las cuentas personales de {B} en redes sociales y plataformas son de su propiedad. {A} podrá administrar el perfil de artista en plataformas de distribución mientras dure el contrato, y deberá entregar los accesos al terminarlo.'],
    ['TERMINACIÓN', 'Cualquiera de LAS PARTES podrá rescindir el contrato si la otra incumple y no corrige el incumplimiento dentro de los treinta días naturales siguientes a su aviso. {B} podrá terminarlo si {A} no le paga regalías debidas o no entrega estados de cuenta durante dos periodos consecutivos, o si {A} entra en concurso mercantil o deja de operar.'],
    ['@morales'], ['@ia'], ['@registro'], ['@confidencial'], ['@impuestos']
  ],
  notas: ['La LFDA exige que la transmisión de derechos patrimoniales sea onerosa y temporal; por eso el contrato fija un plazo de explotación y una reversión.', 'Un 50% de ingresos netos es habitual en sellos independientes; las disqueras grandes suelen ofrecer menos.'] });

L.push({ id: 'licencia-master', cat: 'disquera', t: 'Licencia de uso de máster',
  d: 'Autoriza a un tercero a usar una grabación existente (recopilatorio, sello extranjero, remix, sample o proyecto audiovisual).',
  partes: [['A', 'EL LICENCIANTE', 'artista'], ['B', 'EL LICENCIATARIO']],
  campos: [
    ['grabacion', 'Grabación (título, artista, ISRC)', 'x', '{titulo} — {artista}'],
    ['uso', 'Uso autorizado', 'x', 'inclusión en recopilatorio digital'],
    ['exclusiva', 'Tipo de licencia', 's:no exclusiva|exclusiva', 'no exclusiva'],
    ['territorio', 'Territorio', 't', 'todo el mundo'],
    ['plazo', 'Plazo (años)', 'n', '3'],
    ['pago', 'Pago fijo', 'm', ''],
    ['regalia', 'Regalía adicional sobre ingresos netos', 'p', '0']
  ],
  cl: [
    ['OBJETO', '{A}, como titular de los derechos de productor sobre la grabación {grabacion}, otorga a {B} una licencia {exclusiva} para el siguiente uso: {uso}, en {territorio}, por un plazo de {plazo} años.'],
    ['CONTRAPRESTACIÓN', '{B} pagará a {A} {pago} a la firma, y además el {regalia} de los ingresos netos que obtenga por el uso licenciado, conforme a los estados de cuenta pactados.'],
    ['@auditoria', { pagador: '{B}', receptor: '{A}', periodo: 'semestrales' }],
    ['OBRA MUSICAL', 'Esta licencia cubre únicamente la grabación. {B} deberá obtener por su cuenta las autorizaciones de los titulares de la obra musical (autores o editoras) o cubrir los derechos ante la sociedad de gestión colectiva que corresponda.'],
    ['LÍMITES DEL USO', '{B} no podrá editar, remezclar, acortar ni combinar la grabación con otras obras, ni usarla en publicidad, contenidos políticos o religiosos, fuera de lo expresamente autorizado. Todos los derechos no otorgados quedan reservados a {A}.'],
    ['CRÉDITOS Y METADATOS', '{B} identificará correctamente la grabación con el nombre del artista, el ISRC y el crédito «Cortesía de {A_nombre}» en los metadatos y materiales del uso licenciado.'],
    ['GARANTÍAS', '{A} garantiza que es titular de los derechos licenciados y que ha pagado a los intérpretes lo que les corresponde por la grabación original.'],
    ['TERMINACIÓN', 'Si {B} no paga en tiempo o usa la grabación fuera de lo autorizado y no lo corrige dentro de los quince días naturales siguientes al aviso, la licencia terminará y {B} deberá retirar la grabación de todos los medios.'],
    ['@ia'], ['@registro'], ['@impuestos']
  ] });

L.push({ id: 'distribucion', cat: 'disquera', t: 'Contrato de distribución y servicios de sello',
  d: 'Distribución digital (y física opcional) con servicios de promoción a cambio de un porcentaje, sin cesión de másters.',
  partes: [['A', 'LA DISTRIBUIDORA'], ['B', 'EL TITULAR', 'artista']],
  campos: [
    ['catalogo', 'Catálogo incluido', 'x', '{titulo}'],
    ['comision', 'Comisión de la distribuidora sobre ingresos', 'p', '20'],
    ['plazo', 'Plazo (años)', 'n', '2'],
    ['territorio', 'Territorio', 't', 'todo el mundo'],
    ['servicios', 'Servicios adicionales', 'x', 'pitch a playlists editoriales, campañas en redes, gestión de Content ID y reclamaciones'],
    ['fisico', 'Distribución física', 's:no incluida|incluida', 'no incluida'],
    ['aviso', 'Aviso para no renovar (días)', 'n', '60']
  ],
  cl: [
    ['OBJETO', '{A} distribuirá en exclusiva el catálogo de {B} ({catalogo}) en tiendas y plataformas digitales del territorio de {territorio}, y prestará los siguientes servicios adicionales: {servicios}. Distribución física: {fisico}.'],
    ['TITULARIDAD', '{B} conserva la titularidad de todos los másters y obras. Este contrato solo otorga a {A} una licencia de distribución por el plazo pactado; no implica cesión de derechos.'],
    ['COMISIÓN', '{A} retendrá el {comision} de los ingresos que reciba de las plataformas por el catálogo, y pagará a {B} el resto, sin otros cargos que los aprobados previamente por escrito.'],
    ['@auditoria', { pagador: '{A}', receptor: '{B}', periodo: 'mensuales o trimestrales' }],
    ['ENTREGA Y METADATOS', '{B} entregará el audio, el arte y los metadatos completos (créditos, autores, editoras, ISRC, letras) en los formatos que pida {A}. {A} asignará los códigos que falten y cuidará que los créditos aparezcan correctamente en cada plataforma.'],
    ['PRÁCTICAS PROHIBIDAS', '{A} y {B} se obligan a no usar reproducciones artificiales, compras de seguidores ni servicios de streams falsos. Si una plataforma retiene ingresos o retira contenido por esas prácticas, la parte responsable asumirá las consecuencias.'],
    ['PLAZO Y SALIDA', 'El contrato dura {plazo} años y se renovará por periodos de un año, salvo aviso de cualquiera de LAS PARTES con {aviso} días de anticipación. Al terminar, {A} retirará el catálogo o lo transferirá a la nueva distribuidora sin perder los códigos, las estadísticas ni las listas de reproducción, en coordinación con {B}.'],
    ['@confidencial'], ['@impuestos'], ['@indep']
  ] });

L.push({ id: 'compraventa-masters', cat: 'disquera', t: 'Contrato de cesión de másters y catálogo',
  d: 'Venta de los derechos de productor sobre grabaciones existentes, con precio, inventario de archivos y plazo.',
  partes: [['A', 'EL CEDENTE', 'artista'], ['B', 'EL CESIONARIO']],
  campos: [
    ['catalogo', 'Grabaciones cedidas (título, artista, ISRC)', 'x', '{titulo}'],
    ['precio', 'Precio', 'm', ''],
    ['plazo', 'Plazo de la cesión (años)', 'n', '15'],
    ['territorio', 'Territorio', 't', 'todo el mundo'],
    ['archivos', 'Archivos que se entregan', 'x', 'másters finales, stems, sesiones abiertas, arte y metadatos'],
    ['regalia_remanente', 'Regalía que conserva el cedente (opcional)', 'p', '0']
  ],
  cl: [
    ['OBJETO', '{A} cede a {B} los derechos patrimoniales de productor de fonogramas sobre las grabaciones siguientes: {catalogo}, para su explotación en {territorio} por un plazo de {plazo} años, contados desde la firma.'],
    ['PRECIO', '{B} pagará a {A} {precio} a la firma de este contrato. Además, {B} pagará a {A} el {regalia_remanente} de los ingresos netos que obtenga por la explotación de las grabaciones, si así se pactó.'],
    ['ENTREGA', '{A} entregará a {B}: {archivos}, y le transferirá, en coordinación con la distribuidora, las grabaciones sin cambiar sus códigos ISRC.'],
    ['GARANTÍAS', '{A} declara que es titular de los derechos que cede, que están libres de gravámenes o licencias exclusivas vigentes y que pagó a los intérpretes y productores lo que les correspondía. Las licencias no exclusivas vigentes se respetarán hasta su vencimiento.'],
    ['DERECHOS NO CEDIDOS', 'Esta cesión no incluye los derechos de autor de las obras musicales ni los derechos de los intérpretes. Al terminar el plazo, los derechos regresarán a {A}.'],
    ['@morales'], ['@registro'], ['@impuestos']
  ],
  notas: ['Una cesión por más de 15 años solo es válida si la naturaleza de la obra o la magnitud de la inversión lo justifican, y el contrato debe expresarlo (LFDA, art. 33 y Reglamento, art. 17).'] });
})();
(() => {
const L = window.CONTRATOS.lista;

L.push({ id: 'edicion', cat: 'edicion', t: 'Contrato de edición de obra musical',
  d: 'El autor encarga a una editora la administración y explotación de una o varias obras a cambio de un porcentaje.',
  partes: [['A', 'EL AUTOR', 'artista'], ['B', 'LA EDITORA']],
  campos: [
    ['obras', 'Obras (título, autores y porcentaje de cada uno)', 'x', '{titulo}'],
    ['plazo', 'Plazo (años)', 'n', '5'],
    ['territorio', 'Territorio', 't', 'todo el mundo'],
    ['autor_pct', 'Participación del autor en ingresos editoriales', 'p', '70'],
    ['anticipo', 'Anticipo recuperable (opcional)', 'm', '0'],
    ['explotacion', 'Plazo para lograr la primera explotación comercial (meses)', 'n', '12']
  ],
  decl: { B: ['Que se dedica a la edición y administración de obras musicales y está en posibilidad de registrarlas ante las sociedades de gestión colectiva y las plataformas digitales.'] },
  cl: [
    ['OBJETO', '{A} transmite a {B} los derechos patrimoniales de reproducción, distribución, comunicación pública, puesta a disposición, sincronización y adaptación sobre las obras siguientes: {obras}, con la obligación de {B} de explotarlas, promoverlas y administrarlas en {territorio}, en los términos de los artículos 58 a 60 de la Ley Federal del Derecho de Autor.'],
    ['PLAZO', 'La transmisión será por {plazo} años contados desde la firma. Al vencer, todos los derechos regresarán automáticamente a {A}, sin perjuicio de que {B} cobre los ingresos generados durante la vigencia.'],
    ['REPARTO DE INGRESOS', '{B} pagará a {A} el {autor_pct} de los ingresos editoriales que reciba por las obras, incluidos los de streaming, plataformas de video y redes sociales, sincronizaciones, reproducciones y licencias. Los derechos que las sociedades de gestión colectiva paguen directamente a {A} como autor le corresponden íntegramente y no forman parte de este reparto. {B} entregó a {A} un anticipo de {anticipo}, recuperable solo de las regalías.'],
    ['@auditoria', { pagador: '{B}', receptor: '{A}', periodo: 'semestrales' }],
    ['OBLIGACIONES DE LA EDITORA', '{B} registrará las obras en INDAUTOR (si {A} no lo ha hecho), ante la Sociedad de Autores y Compositores de México (SACM) y ante las administradoras digitales necesarias para cobrar regalías mecánicas y de plataformas; promoverá las obras con intérpretes, productores y supervisores musicales, y perseguirá los usos no autorizados.'],
    ['OBLIGACIÓN DE EXPLOTAR', 'Si en los {explotacion} meses siguientes a la firma {B} no logra ninguna explotación comercial de una obra (grabación publicada, sincronización o licencia), {A} podrá recuperar los derechos sobre esa obra mediante aviso por escrito.'],
    ['CONSENTIMIENTOS DEL AUTOR', '{B} necesitará la autorización previa y por escrito de {A} para traducir la letra, cambiar el título, adaptar la obra, licenciarla para publicidad, campañas políticas o religiosas, o para usos que puedan afectar su honor o reputación.'],
    ['GARANTÍAS', '{A} garantiza que las obras son originales, que tiene derecho a contratarlas y que no las ha transmitido en exclusiva a otra persona. Si existen coautores, solo se transmite la parte que corresponde a {A}.'],
    ['@morales'], ['@ia'], ['@registro'], ['@impuestos']
  ],
  notas: ['A falta de plazo expreso, la ley entiende que la transmisión es por 5 años (LFDA, art. 33).', 'Las regalías de ejecución pública se cobran a través de SACM; el autor debe estar afiliado.'] });

L.push({ id: 'autor-exclusivo', cat: 'edicion', t: 'Contrato de autor exclusivo con editora',
  d: 'El compositor entrega a una editora todas las obras que componga durante un plazo, con anticipos y metas.',
  partes: [['A', 'EL AUTOR', 'artista'], ['B', 'LA EDITORA']],
  campos: [
    ['plazo', 'Plazo de exclusividad (años)', 'n', '2'],
    ['meta', 'Compromiso mínimo de obras por año', 'n', '10'],
    ['anticipo', 'Anticipo anual recuperable', 'm', ''],
    ['autor_pct', 'Participación del autor en ingresos editoriales', 'p', '60'],
    ['retencion', 'Años que la editora conserva las obras después del plazo', 'n', '5'],
    ['excluidas', 'Obras excluidas (compuestas antes)', 'x', '']
  ],
  cl: [
    ['OBJETO', 'Durante {plazo} años, {A} transmitirá a {B} los derechos patrimoniales sobre las obras musicales que componga solo o en colaboración, en la parte que le corresponda, con excepción de las siguientes obras anteriores: {excluidas}.'],
    ['COMPROMISO', '{A} se compromete a entregar al menos {meta} obras nuevas por año, entendidas como obras completas en las que su participación sea de al menos el cincuenta por ciento, o la suma equivalente de participaciones parciales.'],
    ['ANTICIPO', '{B} pagará a {A} un anticipo de {anticipo} por cada año del plazo, en pagos mensuales iguales. El anticipo solo es recuperable de las regalías editoriales de {A} y nunca será exigible como deuda personal.'],
    ['REPARTO', '{B} pagará a {A} el {autor_pct} de los ingresos editoriales que reciba por las obras. Los derechos de autor que pague directamente la sociedad de gestión colectiva a {A} le corresponden íntegramente.'],
    ['@auditoria', { pagador: '{B}', receptor: '{A}', periodo: 'semestrales' }],
    ['DURACIÓN DE LOS DERECHOS', 'Las obras entregadas durante el plazo permanecerán con {B} durante el plazo y {retencion} años más. Después, los derechos revertirán a {A}. Las obras que {B} no logre explotar comercialmente dentro de los dos años siguientes a su entrega revertirán antes, a solicitud de {A}.'],
    ['DESARROLLO', '{B} organizará sesiones de composición con otros autores y productores, presentará las obras a artistas, sellos y supervisores musicales, e informará a {A} cada trimestre sobre las gestiones realizadas.'],
    ['CONSENTIMIENTOS', 'Para traducir, cambiar el título o la letra, o licenciar las obras para publicidad o campañas políticas o religiosas, {B} necesitará la autorización previa y por escrito de {A}.'],
    ['TERMINACIÓN', '{A} podrá terminar el contrato si {B} no paga los anticipos o regalías dentro de los treinta días siguientes a su vencimiento después de recibir aviso por escrito.'],
    ['@morales'], ['@ia'], ['@registro'], ['@impuestos']
  ],
  notas: ['Una cesión por más de 15 años solo es válida si se justifica por la naturaleza de la obra o la inversión, y debe expresarse en el contrato.'] });

L.push({ id: 'coedicion', cat: 'edicion', t: 'Contrato de coedición',
  d: 'Dos editoras (o el autor con su propia editorial) comparten la titularidad y los ingresos de una obra.',
  partes: [['A', 'LA EDITORA ADMINISTRADORA'], ['B', 'LA COEDITORA']],
  campos: [
    ['obras', 'Obras', 'x', '{titulo}'],
    ['pct_a', 'Participación de la administradora', 'p', '50'],
    ['pct_b', 'Participación de la coeditora', 'p', '50'],
    ['comision', 'Comisión de administración', 'p', '10'],
    ['plazo', 'Plazo (años)', 'n', '5']
  ],
  cl: [
    ['OBJETO', 'LAS PARTES son cotitulares de los derechos patrimoniales de edición sobre las obras siguientes: {obras}, en la proporción de {pct_a} para {A} y {pct_b} para {B}, durante {plazo} años.'],
    ['ADMINISTRACIÓN', '{A} administrará las obras en todo el mundo: las registrará, otorgará licencias de reproducción, sincronización y uso digital, y cobrará los ingresos. Para licencias de sincronización en publicidad o de más de un año de exclusividad necesitará la aprobación de {B}.'],
    ['INGRESOS', 'De los ingresos editoriales cobrados, {A} descontará su comisión de administración del {comision} y los gastos directos aprobados por ambas, y repartirá el resto según las participaciones pactadas.'],
    ['@auditoria', { pagador: '{A}', receptor: '{B}', periodo: 'semestrales' }],
    ['SOCIEDADES DE GESTIÓN', 'Cada parte cobrará directamente de las sociedades de gestión colectiva lo que le corresponda como editora cuando la sociedad lo permita.'],
    ['@registro'], ['@impuestos']
  ] });

L.push({ id: 'subedicion', cat: 'edicion', t: 'Contrato de subedición (representación en el extranjero)',
  d: 'Una editora extranjera administra y promueve el catálogo en su territorio a cambio de un porcentaje.',
  partes: [['A', 'LA EDITORA ORIGINAL'], ['B', 'LA SUBEDITORA']],
  campos: [
    ['catalogo', 'Catálogo', 'x', ''],
    ['territorio', 'Territorio de la subedición', 't', 'Estados Unidos y Canadá'],
    ['plazo', 'Plazo (años)', 'n', '3'],
    ['pct_sub', 'Porcentaje que retiene la subeditora', 'p', '20'],
    ['pct_local', 'Porcentaje que retiene si consigue una versión local', 'p', '40'],
    ['moneda', 'Moneda de pago', 't', 'dólares estadounidenses']
  ],
  cl: [
    ['OBJETO', '{A} otorga a {B} el derecho exclusivo de administrar y promover el catálogo siguiente: {catalogo}, en {territorio}, durante {plazo} años.'],
    ['FACULTADES', '{B} registrará las obras ante las sociedades de gestión del territorio, otorgará licencias de reproducción, digitales y de sincronización, y cobrará los ingresos generados en el territorio. Las sincronizaciones publicitarias, traducciones o adaptaciones requerirán aprobación previa de {A}.'],
    ['REPARTO', '{B} retendrá el {pct_sub} de los ingresos cobrados en el territorio, calculados en origen, y pagará el resto a {A}. Para las grabaciones o versiones locales conseguidas por {B}, retendrá el {pct_local}. Los pagos se harán en {moneda}.'],
    ['@auditoria', { pagador: '{B}', receptor: '{A}', periodo: 'semestrales' }],
    ['TRADUCCIONES', 'Las traducciones o adaptaciones autorizadas pertenecerán a {A} y a los autores originales; quien traduzca solo recibirá la participación que apruebe {A} por escrito.'],
    ['FIN DEL CONTRATO', 'Al terminar el plazo, {B} dejará de otorgar licencias y seguirá pagando, durante doce meses, los ingresos que reciba por usos realizados durante la vigencia.'],
    ['@impuestos']
  ] });

L.push({ id: 'cesion-obra', cat: 'edicion', t: 'Contrato de cesión de derechos patrimoniales de obra',
  d: 'Transmisión onerosa y temporal de derechos sobre una obra musical (letra, música o ambas).',
  partes: [['A', 'EL CEDENTE', 'artista'], ['B', 'EL CESIONARIO']],
  campos: [
    ['obra', 'Obra (título, autores y porcentaje cedido)', 'x', '{titulo}'],
    ['derechos', 'Derechos cedidos', 'x', 'reproducción, distribución, comunicación pública, puesta a disposición en plataformas digitales, sincronización y adaptación'],
    ['territorio', 'Territorio', 't', 'todo el mundo'],
    ['plazo', 'Plazo (años)', 'n', '5'],
    ['contraprestacion', 'Forma de pago', 's:cantidad fija|participación en ingresos|cantidad fija más participación', 'participación en ingresos'],
    ['monto', 'Cantidad fija (si aplica)', 'm', '0'],
    ['pct', 'Participación del cedente en ingresos (si aplica)', 'p', '50'],
    ['justificacion', 'Si el plazo supera 15 años, explica por qué', 'x', '']
  ],
  cl: [
    ['OBJETO', '{A} cede a {B} los siguientes derechos patrimoniales: {derechos}, sobre la obra {obra}, para su explotación en {territorio} durante {plazo} años contados desde la firma.'],
    ['CONTRAPRESTACIÓN', 'Conforme al artículo 31 de la Ley Federal del Derecho de Autor, la cesión es onerosa. La contraprestación será: {contraprestacion}. Cantidad fija: {monto}. Participación del cedente: {pct} de los ingresos que {B} obtenga por la explotación de la obra.'],
    ['@auditoria', { pagador: '{B}', receptor: '{A}', periodo: 'semestrales' }],
    ['PLAZO Y REVERSIÓN', 'Al terminar el plazo, los derechos regresarán a {A} sin necesidad de aviso. Si el plazo pactado es mayor de quince años, LAS PARTES lo justifican así: {justificacion}.'],
    ['GARANTÍAS', '{A} garantiza que es autor o titular de los derechos que cede, que la obra es original y que no ha otorgado sobre ella derechos exclusivos incompatibles.'],
    ['@morales'], ['@ia'], ['@registro'], ['@impuestos']
  ],
  notas: ['La ley no permite ceder derechos “a perpetuidad”: toda transmisión es onerosa y temporal (LFDA, art. 30).', 'La cesión solo surte efectos frente a terceros si se inscribe en INDAUTOR (LFDA, art. 32).'] });

L.push({ id: 'licencia-obra', cat: 'edicion', t: 'Licencia de uso de obra musical',
  d: 'Autorización para usar una obra en un proyecto concreto (podcast, evento, curso, juego, app, sample de letra).',
  partes: [['A', 'EL LICENCIANTE', 'artista'], ['B', 'EL LICENCIATARIO']],
  campos: [
    ['obra', 'Obra', 'x', '{titulo}'],
    ['proyecto', 'Proyecto o uso', 'x', ''],
    ['exclusiva', 'Tipo de licencia', 's:no exclusiva|exclusiva', 'no exclusiva'],
    ['medios', 'Medios', 't', 'plataformas digitales y redes sociales'],
    ['territorio', 'Territorio', 't', 'México'],
    ['plazo', 'Plazo', 't', '1 año'],
    ['pago', 'Pago', 'm', '']
  ],
  cl: [
    ['OBJETO', '{A} otorga a {B} una licencia {exclusiva} para usar la obra {obra} en el proyecto: {proyecto}, a través de {medios}, en {territorio}, por {plazo}.'],
    ['PAGO', '{B} pagará a {A} {pago} a la firma de este contrato.'],
    ['ALCANCE', 'La licencia no permite modificar la letra o la música, usar el título de la obra como nombre del proyecto ni crear obras derivadas, salvo autorización por escrito. Si el uso requiere una grabación existente, {B} deberá obtener aparte la licencia del titular del máster.'],
    ['CRÉDITO', '{B} dará crédito a la obra y a sus autores en el proyecto y en su descripción en plataformas.'],
    ['DERECHOS DE COMUNICACIÓN PÚBLICA', 'Esta licencia no exime a {B} de cubrir, cuando corresponda, los derechos de comunicación pública ante la sociedad de gestión colectiva respectiva.'],
    ['@ia'], ['@impuestos']
  ] });

L.push({ id: 'licencia-version', cat: 'edicion', t: 'Licencia para grabar una versión (cover)',
  d: 'Autorización del autor o editora para grabar y distribuir una versión de una obra ajena.',
  partes: [['A', 'EL TITULAR'], ['B', 'EL INTÉRPRETE', 'artista']],
  campos: [
    ['obra', 'Obra (título y autores)', 'x', ''],
    ['version', 'Descripción de la versión', 'x', 'versión acústica sin cambios en la letra'],
    ['territorio', 'Territorio', 't', 'todo el mundo'],
    ['pago', 'Pago inicial (opcional)', 'm', '0'],
    ['regalia', 'Regalía sobre ingresos netos de la grabación', 'p', '8']
  ],
  cl: [
    ['OBJETO', '{A} autoriza a {B} a grabar la obra {obra} en una {version}, y a distribuir la grabación en plataformas digitales y formatos físicos en {territorio}.'],
    ['ARREGLO Y LETRA', 'Se permite un arreglo musical que respete la esencia de la obra. Cualquier cambio en la letra, traducción o adaptación requerirá autorización por escrito de {A}; el arreglo no otorga a {B} derechos de autor sobre la obra.'],
    ['PAGO', '{B} pagará a {A} {pago} a la firma, y además el {regalia} de los ingresos netos que obtenga por la grabación. Si la distribuidora de {B} paga las regalías mecánicas a través de una administradora o sociedad de gestión, esos pagos se descontarán de esta regalía.'],
    ['@auditoria', { pagador: '{B}', receptor: '{A}', periodo: 'semestrales' }],
    ['CRÉDITOS Y METADATOS', '{B} identificará correctamente a los autores y editoras en los metadatos de distribución. Esta licencia no incluye el uso en sincronización, publicidad ni video con fines comerciales para terceros.'],
    ['@impuestos']
  ] });

L.push({ id: 'coautoria', cat: 'edicion', t: 'Acuerdo de coautoría y reparto (split sheet)',
  d: 'Quién escribió qué y qué porcentaje le corresponde a cada autor. Se firma el mismo día de la sesión.',
  partes: [['A', 'AUTOR 1', 'artista'], ['B', 'AUTOR 2'], ['C', 'AUTOR 3']],
  campos: [
    ['obra', 'Título de la obra', 't', '{titulo}'],
    ['fecha_creacion', 'Fecha y lugar de creación', 't', ''],
    ['pct_a', 'Porcentaje del autor 1', 'p', '34'],
    ['aporte_a', 'Aportación del autor 1', 't', 'letra y melodía'],
    ['pct_b', 'Porcentaje del autor 2', 'p', '33'],
    ['aporte_b', 'Aportación del autor 2', 't', 'música'],
    ['pct_c', 'Porcentaje del autor 3', 'p', '33'],
    ['aporte_c', 'Aportación del autor 3', 't', 'producción y música'],
    ['samples', 'Muestras o interpolaciones de obras ajenas', 'x', 'ninguna']
  ],
  carta: true,
  cl: [
    ['COAUTORÍA', 'Los firmantes declaran ser coautores de la obra musical «{obra}», creada en {fecha_creacion}, con las siguientes aportaciones y participaciones: {A_nombre}: {aporte_a}, {pct_a}; {B_nombre}: {aporte_b}, {pct_b}; {C_nombre}: {aporte_c}, {pct_c}. La suma de las participaciones es del cien por ciento.'],
    ['REGISTRO', 'Cada autor podrá registrar la obra ante INDAUTOR y declararla ante la SACM o su sociedad de gestión con estos porcentajes. Ninguno registrará porcentajes distintos sin el acuerdo por escrito de los demás.'],
    ['EXPLOTACIÓN', 'Cada coautor conserva su parte y podrá contratarla con la editora de su elección. Las licencias de sincronización y los cambios en la obra requerirán el acuerdo de autores que representen la mayoría de los porcentajes, sin que nadie pueda negarse sin causa razonable.'],
    ['MUESTRAS DE TERCEROS', 'Muestras o interpolaciones de obras ajenas: {samples}. Si existen, los porcentajes anteriores se ajustarán en proporción a lo que se pacte con sus titulares.'],
    ['DERECHOS DE GRABACIÓN', 'Este acuerdo se refiere solo a la obra musical. Los derechos sobre la grabación (máster) y las regalías de productor se rigen por acuerdos separados.']
  ],
  notas: ['Llénalo al terminar cada sesión de composición: evita la mayoría de los conflictos de autoría.', 'Si son dos autores, deja en blanco los datos del tercero y su porcentaje en 0.'] });

L.push({ id: 'sincronizacion', cat: 'medios', t: 'Licencia de sincronización',
  d: 'Uso de una canción (obra y máster) en película, serie, publicidad, videojuego o contenido para redes de una marca.',
  partes: [['A', 'EL LICENCIANTE', 'artista'], ['B', 'EL PRODUCTOR AUDIOVISUAL']],
  campos: [
    ['cancion', 'Canción (obra y grabación)', 'x', '{titulo} — {artista}'],
    ['incluye', 'La licencia incluye', 's:obra y máster|solo la obra|solo el máster', 'obra y máster'],
    ['produccion', 'Producción audiovisual', 't', ''],
    ['tipo_uso', 'Tipo de uso', 's:música de fondo|uso destacado|tema principal o créditos|publicidad', 'música de fondo'],
    ['duracion', 'Duración máxima del fragmento', 't', '30 segundos'],
    ['medios', 'Medios', 'x', 'plataformas de streaming, televisión, cine, redes sociales y festivales'],
    ['territorio', 'Territorio', 't', 'todo el mundo'],
    ['plazo', 'Plazo', 't', '5 años'],
    ['pago', 'Pago', 'm', '']
  ],
  cl: [
    ['OBJETO', '{A} otorga a {B} una licencia no exclusiva para sincronizar la canción {cancion} ({incluye}) en la producción «{produccion}», como {tipo_uso}, con una duración máxima de {duracion}.'],
    ['MEDIOS, TERRITORIO Y PLAZO', 'La producción con la canción podrá explotarse en {medios}, en {territorio}, durante {plazo}. El uso en avances, tráileres y promoción de la propia producción está incluido. Toda campaña publicitaria de la producción o de marcas asociadas requerirá una licencia adicional.'],
    ['PAGO', '{B} pagará a {A} {pago} a la firma, contra CFDI.'],
    ['COMUNICACIÓN PÚBLICA', 'Esta licencia no incluye los derechos de comunicación pública, que se cobran a través de las sociedades de gestión colectiva. {B} entregará a {A} y a las sociedades la hoja de música (cue sheet) de la producción.'],
    ['INTEGRIDAD', '{B} no alterará la letra ni el sentido de la canción, no la asociará con contenidos que dañen la reputación de los autores o intérpretes y solo la editará en duración para ajustarla a la escena.'],
    ['CRÉDITOS', '{B} dará crédito a la canción, sus autores, el intérprete y los titulares en los créditos de la producción y en su ficha de las plataformas.'],
    ['@ia'], ['@impuestos']
  ],
  notas: ['Si el licenciante no controla el máster o la obra completos, cada titular debe firmar su parte.'] });

L.push({ id: 'encargo', cat: 'medios', t: 'Contrato de composición por encargo',
  d: 'Música original para película, serie, publicidad, videojuego, podcast o evento, por encargo de un cliente.',
  partes: [['A', 'EL COMITENTE'], ['B', 'EL COMPOSITOR', 'estudio']],
  campos: [
    ['proyecto', 'Proyecto', 't', ''],
    ['entregables', 'Entregables', 'x', 'tema principal de 60 segundos, tres variaciones de 15 segundos y stems'],
    ['honorarios', 'Honorarios', 'm', ''],
    ['pagos', 'Calendario de pagos', 't', '50% a la firma y 50% a la entrega final'],
    ['entrega', 'Fecha de entrega', 'f', ''],
    ['revisiones', 'Rondas de cambios incluidas', 'n', '2'],
    ['uso', 'Uso autorizado de la música', 'x', ''],
    ['portafolio', 'Portafolio del compositor', 's:podrá mostrar la música en su portafolio una vez publicado el proyecto|no podrá mostrar la música en su portafolio', 'podrá mostrar la música en su portafolio una vez publicado el proyecto']
  ],
  cl: [
    ['OBJETO', '{B} compondrá y producirá para {A} música original para el proyecto «{proyecto}», con los siguientes entregables: {entregables}.'],
    ['OBRA POR ENCARGO', 'Conforme al artículo 83 de la Ley Federal del Derecho de Autor, {A} será titular de los derechos patrimoniales sobre la música para el siguiente uso: {uso}. {B} conserva el derecho a ser mencionado como autor y los derechos de remuneración por comunicación pública que la ley le reconoce, que podrá cobrar a través de su sociedad de gestión colectiva.'],
    ['HONORARIOS', '{A} pagará a {B} {honorarios}, conforme a este calendario: {pagos}. Los costos de músicos, estudio o licencias de sonidos extraordinarios que pida {A} se cotizarán por separado.'],
    ['ENTREGA Y CAMBIOS', '{B} entregará a más tardar el {entrega}. El precio incluye {revisiones} rondas de cambios; los cambios de concepto o adicionales se cotizarán aparte. Se entenderá aprobado el trabajo si {A} no envía comentarios dentro de los diez días naturales siguientes a la entrega.'],
    ['ORIGINALIDAD', '{B} garantiza que la música es original y que los sonidos de bibliotecas que use tienen licencia para uso comercial.'],
    ['PORTAFOLIO', '{B} {portafolio}.'],
    ['@morales'], ['@ia'], ['@confidencial'], ['@impuestos'], ['@indep']
  ] });

L.push({ id: 'grabacion-transmision', cat: 'medios', t: 'Autorización de grabación y transmisión de presentación',
  d: 'Permiso para grabar, transmitir en vivo (streaming) y publicar un show o una sesión en video.',
  partes: [['A', 'EL ARTISTA', 'artista'], ['B', 'EL PRODUCTOR']],
  campos: [
    ['evento', 'Evento o sesión', 't', ''],
    ['fecha_evento', 'Fecha y lugar', 't', ''],
    ['transmision', 'Transmisión', 's:en vivo y en diferido|solo en vivo|solo grabación para publicar después', 'en vivo y en diferido'],
    ['plataformas', 'Plataformas', 't', 'YouTube, Instagram y TikTok'],
    ['plazo', 'Tiempo que el contenido puede quedar publicado', 't', '2 años'],
    ['pago', 'Pago al artista', 'm', '0'],
    ['copia', 'Copia para el artista', 's:entregará al artista una copia del video completo en alta calidad|no entregará copia del video', 'entregará al artista una copia del video completo en alta calidad']
  ],
  cl: [
    ['OBJETO', '{A} autoriza a {B} a grabar en audio y video su presentación en {evento}, el {fecha_evento}, para su difusión {transmision} en {plataformas}, durante {plazo}.'],
    ['PAGO', '{B} pagará a {A} {pago} por esta autorización, adicional a cualquier pago por la presentación.'],
    ['LÍMITES', 'La grabación no podrá distribuirse como disco o sencillo, venderse, sincronizarse en publicidad ni editarse de forma que altere el sentido de la presentación, sin autorización por escrito de {A}. Los fragmentos promocionales están permitidos.'],
    ['OBRAS MUSICALES', '{B} cubrirá los derechos de comunicación pública de las obras ante la sociedad de gestión que corresponda o verificará que la plataforma cuente con licencia.'],
    ['COPIA', '{B} {copia}. {A} podrá publicar la grabación en sus propios canales dando crédito a {B}.'],
    ['@ia']
  ] });
})();
(() => {
const L = window.CONTRATOS.lista;

L.push({ id: 'management', cat: 'representacion', t: 'Contrato de representación artística (management)',
  d: 'El mánager dirige la carrera del artista a cambio de una comisión sobre sus ingresos, con plazo y metas.',
  partes: [['A', 'EL REPRESENTANTE'], ['B', 'EL ARTISTA', 'artista']],
  campos: [
    ['plazo', 'Plazo (años)', 'n', '2'],
    ['comision', 'Comisión sobre ingresos brutos', 'p', '20'],
    ['excluidos', 'Ingresos sin comisión', 'x', 'regalías de obras y másters creados antes de este contrato, apoyos y becas personales'],
    ['meta', 'Meta para renovar automáticamente', 't', 'ingresos brutos del artista de al menos $300,000 en el último año'],
    ['post', 'Comisión después de terminar (meses y %)', 't', '12 meses al 50% de la comisión'],
    ['gastos', 'Gastos que puede cobrar sin aprobación (por mes)', 'm', '3000'],
    ['territorio', 'Territorio', 't', 'todo el mundo']
  ],
  cl: [
    ['OBJETO', '{B} designa a {A} como su representante personal exclusivo en {territorio} para asesorarlo y gestionar su carrera artística: estrategia, lanzamientos, negociación de contratos, relación con sellos, editoras, agencias, medios y marcas, y coordinación de su equipo de trabajo.'],
    ['LÍMITES DEL MANDATO', '{A} no podrá firmar contratos, cobrar ni recibir pagos en nombre de {B}, ni comprometer su imagen o su agenda, sin autorización expresa y por escrito de {B} en cada caso. {A} no actuará como agencia de contrataciones salvo que lo pacten por separado.'],
    ['COMISIÓN', '{B} pagará a {A} el {comision} de los ingresos brutos que obtenga por su actividad artística durante el plazo, incluidos conciertos, regalías, sincronizaciones, patrocinios y redes sociales. No causan comisión: {excluidos}, ni los pagos que se destinen a cubrir costos de producción de shows, grabaciones o videos.'],
    ['GASTOS', '{A} cubrirá sus gastos de oficina. Los gastos que haga a favor de la carrera de {B} se reembolsarán con comprobantes; los que superen {gastos} al mes requerirán aprobación previa por escrito.'],
    ['TRANSPARENCIA', '{A} informará a {B} cada mes de las gestiones realizadas y le dará acceso a los contratos, estados de cuenta y comunicaciones relacionados con su carrera. Cualquier conflicto de interés (por ejemplo, ser socio de un sello o agencia que contrate con {B}) deberá informarse antes de negociar.'],
    ['PLAZO Y METAS', 'El plazo es de {plazo} años. Se renovará por un año más solo si se cumple la siguiente meta: {meta}. Si no se cumple, el contrato terminará al vencimiento, salvo acuerdo por escrito.'],
    ['COMISIONES POSTERIORES', 'Al terminar, {A} conservará el derecho a comisión sobre los contratos que negoció y se firmaron durante el plazo, en los siguientes términos: {post}. Después, no tendrá derecho a ninguna comisión.'],
    ['TERMINACIÓN ANTICIPADA', 'Cualquiera de LAS PARTES podrá terminar el contrato por incumplimiento grave no corregido dentro de los treinta días siguientes al aviso. {B} podrá terminarlo además si {A} deja de representarlo activamente durante noventa días o si incurre en abuso de confianza.'],
    ['@ia'], ['@confidencial'], ['@impuestos'], ['@indep']
  ],
  notas: ['Una comisión del 15% al 20% sobre ingresos brutos es lo habitual.', 'Si el artista es menor de edad, firma también quien ejerza la patria potestad y anexa la autorización de padres o tutores.'] });

L.push({ id: 'booking', cat: 'representacion', t: 'Contrato de agencia de contrataciones (booking)',
  d: 'La agencia consigue presentaciones en vivo para el artista a cambio de una comisión por fecha cerrada.',
  partes: [['A', 'LA AGENCIA'], ['B', 'EL ARTISTA', 'artista']],
  campos: [
    ['exclusiva', 'Exclusividad', 's:exclusiva|no exclusiva', 'exclusiva'],
    ['territorio', 'Territorio', 't', 'México'],
    ['plazo', 'Plazo (meses)', 'n', '12'],
    ['comision', 'Comisión por fecha', 'p', '15'],
    ['minimo', 'Pago mínimo por presentación', 'm', ''],
    ['meta', 'Fechas mínimas por semestre', 'n', '6']
  ],
  cl: [
    ['OBJETO', '{B} contrata a {A} como agencia {exclusiva} para conseguir y negociar presentaciones en vivo en {territorio}, durante {plazo} meses.'],
    ['CONDICIONES DE LAS FECHAS', '{A} solo ofrecerá fechas con un pago mínimo de {minimo} por presentación, salvo autorización de {B}. Toda fecha requerirá la confirmación por escrito de {B} y un contrato de presentación firmado con el organizador, con anticipo.'],
    ['COMISIÓN', '{B} pagará a {A} el {comision} del pago neto de cada presentación conseguida por {A}, una vez que {B} lo haya cobrado. Se entiende por pago neto el honorario de la presentación sin incluir viáticos, hospedaje, transporte ni costos de producción.'],
    ['COBROS', 'Los anticipos y pagos se depositarán directamente a {B} o a una cuenta que {B} apruebe por escrito. Si {A} recibe pagos, los entregará a {B} dentro de los cinco días hábiles siguientes, descontando solo su comisión.'],
    ['META', 'Si {A} no consigue al menos {meta} fechas por semestre, {B} podrá terminar el contrato con aviso de quince días.'],
    ['FECHAS POSTERIORES', 'Al terminar, {A} cobrará su comisión solo de las fechas que haya confirmado durante la vigencia.'],
    ['@confidencial'], ['@impuestos'], ['@indep']
  ] });

L.push({ id: 'presentacion', cat: 'shows', t: 'Contrato de presentación en vivo',
  d: 'Contratación del artista para un concierto, festival, evento privado o corporativo.',
  partes: [['A', 'EL ORGANIZADOR'], ['B', 'EL ARTISTA', 'artista']],
  campos: [
    ['evento', 'Evento', 't', ''],
    ['lugar_evento', 'Recinto y dirección', 't', ''],
    ['fecha_evento', 'Fecha', 'f', ''],
    ['horario', 'Llamado, prueba de sonido y horario del show', 't', 'llamado 17:00, prueba 18:00, show 21:00'],
    ['duracion', 'Duración del show (minutos)', 'n', '60'],
    ['honorario', 'Honorario', 'm', ''],
    ['anticipo', 'Anticipo para confirmar', 'p', '50'],
    ['incluye', 'El organizador cubre', 'x', 'audio e iluminación según rider técnico, camerino, hospedaje y alimentos para el equipo'],
    ['viaticos', 'Transporte y viáticos', 's:a cargo del organizador|incluidos en el honorario', 'a cargo del organizador'],
    ['radio', 'Exclusividad territorial (km y días)', 't', '50 km, 30 días antes y después'],
    ['cancelacion', 'Pago si el organizador cancela con menos de 15 días', 'p', '100']
  ],
  cl: [
    ['OBJETO', '{B} realizará una presentación musical en vivo de {duracion} minutos en el evento «{evento}», en {lugar_evento}, el {fecha_evento}, con el siguiente horario: {horario}.'],
    ['HONORARIO', '{A} pagará a {B} {honorario}: el {anticipo} a la firma para confirmar la fecha y el resto a más tardar el día anterior al evento o antes de subir al escenario. Sin anticipo, la fecha no se considera confirmada. Transporte y viáticos: {viaticos}.'],
    ['OBLIGACIONES DEL ORGANIZADOR', '{A} cubrirá: {incluye}, conforme al rider técnico y de camerino que forma parte de este contrato como anexo. También obtendrá los permisos del evento, contratará seguridad suficiente, cubrirá los derechos de comunicación pública de las obras ante la sociedad de gestión correspondiente y contará con un plan de protección civil.'],
    ['GRABACIÓN Y TRANSMISIÓN', '{A} no podrá grabar ni transmitir la presentación con fines comerciales sin autorización por escrito de {B}. Se permite el registro de fragmentos para la promoción del evento en redes sociales, con crédito a {B}.'],
    ['PROMOCIÓN', '{A} usará solo el nombre, las fotos y el logotipo que entregue {B} y someterá a su aprobación los materiales promocionales. El orden y tamaño de los nombres en los carteles se pactará por escrito.'],
    ['EXCLUSIVIDAD', '{B} no se presentará en otro evento público dentro de un radio de {radio}, salvo acuerdo con {A}.'],
    ['CANCELACIONES', 'Si {A} cancela el evento por causas ajenas a {B} con menos de quince días de anticipación, pagará el {cancelacion} del honorario; con más anticipación, {B} conservará el anticipo. Si {B} cancela sin causa justificada, devolverá el anticipo y buscará de buena fe reprogramar la fecha.'],
    ['SEGURIDAD', 'Si existen condiciones que pongan en riesgo la seguridad del público o del equipo (fallas eléctricas, clima severo, sobrecupo, falta de seguridad), {B} podrá suspender la presentación sin responsabilidad y conservará el pago, salvo que la causa sea imputable a {B}.'],
    ['@fuerza'], ['@impuestos'], ['@indep']
  ],
  notas: ['Anexa el rider técnico y de camerino (hay un modelo en esta misma categoría).'] });

L.push({ id: 'rider', cat: 'shows', t: 'Rider técnico y de camerino (anexo)',
  d: 'Requerimientos de audio, iluminación, escenario, camerino y hospitalidad para anexar al contrato del show.',
  partes: [['A', 'EL ORGANIZADOR'], ['B', 'EL ARTISTA', 'artista']],
  campos: [
    ['integrantes', 'Integrantes en escenario y equipo técnico', 't', '5 músicos y 3 técnicos'],
    ['audio', 'Sistema de sonido', 'x', 'sistema de sonido de línea profesional adecuado al aforo, consola digital de 32 canales en FOH, 6 mezclas de monitoreo (4 cuñas y 2 sistemas in-ear)'],
    ['backline', 'Backline', 'x', 'batería completa (bombo 22"), amplificador de bajo, dos amplificadores de guitarra, teclado de 88 teclas con base'],
    ['input', 'Lista de canales', 'x', 'según el input list adjunto'],
    ['ilum', 'Iluminación y video', 'x', 'iluminación profesional con operador; pantalla opcional'],
    ['escenario', 'Escenario', 't', 'mínimo 8 x 6 metros, techado, con tierra física'],
    ['camerino', 'Camerino y alimentos', 'x', 'camerino privado con espejo, baño, toallas, 12 aguas, refrescos, café y fruta; cena caliente para el equipo'],
    ['tecnico_local', 'Personal técnico del organizador', 't', 'ingeniero de sistema y dos asistentes desde el montaje hasta el desmontaje']
  ],
  carta: true,
  cl: [
    ['ALCANCE', 'Este rider forma parte del contrato de presentación entre {A} y {B}. {A} se obliga a cumplirlo y cualquier cambio requiere la aprobación por escrito del equipo técnico de {B} con al menos diez días de anticipación.'],
    ['EQUIPO EN ESCENARIO', 'Integrantes: {integrantes}. Escenario: {escenario}.'],
    ['AUDIO', 'Sistema de audio: {audio}. Canales: {input}. Personal: {tecnico_local}.'],
    ['BACKLINE', '{backline}. Todo el equipo debe estar probado y en buen estado antes del llamado.'],
    ['ILUMINACIÓN Y VIDEO', '{ilum}.'],
    ['CAMERINO Y HOSPITALIDAD', '{camerino}. El camerino debe estar disponible desde el llamado hasta una hora después del show, con acceso controlado.'],
    ['TIEMPOS', 'El montaje y la prueba de sonido deben terminar al menos una hora antes de abrir puertas. Si el organizador retrasa la prueba, el artista podrá ajustar su repertorio para cumplir el horario sin que eso se considere incumplimiento.']
  ] });

L.push({ id: 'audio-iluminacion', cat: 'shows', t: 'Contrato de servicio de audio e iluminación',
  d: 'Renta de equipo y operación técnica para un evento: equipo, montaje, personal, horarios y responsabilidad.',
  partes: [['A', 'EL CLIENTE'], ['B', 'EL PROVEEDOR', 'estudio']],
  campos: [
    ['evento', 'Evento, lugar y fecha', 't', ''],
    ['equipo', 'Equipo y servicios', 'x', 'sistema de audio para 500 personas, consola digital, microfonía, monitoreo e iluminación básica con operador'],
    ['montaje', 'Horario de montaje y desmontaje', 't', ''],
    ['precio', 'Precio', 'm', ''],
    ['anticipo', 'Anticipo', 'p', '50'],
    ['deposito', 'Depósito en garantía (opcional)', 'm', '0']
  ],
  cl: [
    ['OBJETO', '{B} proporcionará a {A} el siguiente equipo y servicios: {equipo}, para el evento {evento}, incluyendo transporte, montaje, operación y desmontaje en el horario siguiente: {montaje}.'],
    ['PRECIO', '{A} pagará a {B} {precio}: el {anticipo} a la firma y el resto antes del inicio del evento. {A} entregará además un depósito en garantía de {deposito}, que se devolverá al terminar si no hay daños.'],
    ['CONDICIONES DEL LUGAR', '{A} garantizará acceso para la carga, energía eléctrica estable con tierra física y la capacidad indicada por {B}, protección contra lluvia y seguridad para el equipo durante todo el evento.'],
    ['RESPONSABILIDAD', '{A} responderá por los daños al equipo causados por el público, por terceros a su cargo o por fallas en las condiciones del lugar. {B} responde por el funcionamiento de su equipo y por la conducta de su personal.'],
    ['NIVELES DE VOLUMEN', '{B} operará el equipo respetando las disposiciones de la autoridad local sobre ruido y los límites que fije el recinto.'],
    ['@fuerza'], ['@impuestos'], ['@indep']
  ] });

L.push({ id: 'patrocinio', cat: 'shows', t: 'Contrato de patrocinio de evento, gira o lanzamiento',
  d: 'Una marca aporta dinero o especie a cambio de visibilidad, menciones y contenidos acordados.',
  partes: [['A', 'EL PATROCINADOR'], ['B', 'EL PATROCINADO', 'artista']],
  campos: [
    ['proyecto', 'Proyecto patrocinado', 't', ''],
    ['aportacion', 'Aportación económica', 'm', ''],
    ['especie', 'Aportación en especie', 'x', ''],
    ['beneficios', 'Beneficios para la marca', 'x', 'logotipo en cartel y pantallas, 3 publicaciones en redes del artista, mención en escenario, 10 accesos'],
    ['exclusividad', 'Exclusividad de categoría', 't', 'bebidas energéticas'],
    ['plazo', 'Vigencia', 't', ''],
    ['publicidad', 'Duración de la publicidad con imagen del artista', 't', '6 meses']
  ],
  cl: [
    ['OBJETO', '{A} patrocinará el proyecto «{proyecto}» de {B} con una aportación económica de {aportacion} y la siguiente aportación en especie: {especie}.'],
    ['BENEFICIOS', 'A cambio, {B} otorgará a {A}: {beneficios}. Los contenidos se publicarán con las etiquetas de publicidad que exijan las plataformas y la normatividad aplicable.'],
    ['PAGOS', 'La aportación económica se pagará en dos partes: cincuenta por ciento a la firma y cincuenta por ciento a más tardar quince días antes del proyecto.'],
    ['EXCLUSIVIDAD', '{B} no aceptará patrocinios de marcas competidoras en la categoría de {exclusividad} durante la vigencia: {plazo}.'],
    ['USO DE IMAGEN', '{A} podrá usar la imagen y el nombre de {B} en publicidad relacionada con el patrocinio solo con materiales aprobados por {B} y durante {publicidad} contados desde su primera difusión. Cada periodo adicional requerirá una nueva remuneración, conforme a la reforma a la Ley Federal del Trabajo y a la Ley Federal del Derecho de Autor de mayo de 2026.'],
    ['VALORES Y CONTENIDOS', '{B} no está obligado a publicar mensajes que contradigan sus valores o a hacer declaraciones sobre productos que no haya probado. {A} no podrá asociar a {B} con campañas políticas o religiosas.'],
    ['@ia'], ['@fuerza'], ['@impuestos'], ['@indep']
  ] });

L.push({ id: 'imagen-voz', cat: 'imagen', t: 'Autorización de uso de imagen, voz y nombre',
  d: 'Permiso de una persona para usar su imagen o voz en un video, sesión de fotos, documental o campaña.',
  partes: [['A', 'LA PERSONA RETRATADA'], ['B', 'EL PRODUCTOR', 'artista']],
  campos: [
    ['proyecto', 'Proyecto', 't', 'video musical de {titulo}'],
    ['participacion', 'Participación', 't', 'aparición en pantalla'],
    ['medios', 'Medios', 't', 'plataformas digitales, redes sociales y televisión'],
    ['plazo', 'Plazo de uso', 't', 'indefinido para el video; 6 meses para publicidad pagada'],
    ['pago', 'Pago', 'm', '0'],
    ['ia_ok', 'Uso con inteligencia artificial', 's:no autorizado|autorizado solo para retoque y corrección de color', 'no autorizado']
  ],
  carta: true,
  cl: [
    ['AUTORIZACIÓN', 'Conforme al artículo 87 de la Ley Federal del Derecho de Autor, {A} autoriza a {B} a fijar y usar su imagen, su voz y su nombre, captados en su {participacion} en el proyecto «{proyecto}», para difundirlo en {medios}, con el siguiente plazo: {plazo}.'],
    ['CONTRAPRESTACIÓN', 'Por esta autorización, {B} pagará a {A} {pago}.'],
    ['LÍMITES', 'La imagen y la voz no se usarán en contextos que afecten el honor o la reputación de {A}, ni para anunciar productos o servicios distintos del proyecto sin una nueva autorización por escrito. Uso con inteligencia artificial: {ia_ok}; en ningún caso se podrán crear réplicas o clones de la imagen o la voz de {A}.'],
    ['REVOCACIÓN', '{A} podrá revocar esta autorización por escrito, pero deberá cubrir los daños y perjuicios que cause a {B} si el material ya se publicó o se invirtió en él, conforme a la ley.']
  ],
  notas: ['Para menores de edad, firma también quien ejerza la patria potestad.'] });

L.push({ id: 'foto-video', cat: 'imagen', t: 'Contrato de servicios de fotografía y video',
  d: 'Sesión de fotos, video musical o contenido para redes: entregables, plazos, derechos de uso y crédito.',
  partes: [['A', 'EL CLIENTE', 'artista'], ['B', 'EL FOTÓGRAFO O REALIZADOR']],
  campos: [
    ['servicio', 'Servicio', 'x', 'sesión de fotos de 4 horas para el lanzamiento'],
    ['entregables', 'Entregables', 'x', '25 fotos editadas en alta resolución y 10 videos verticales cortos'],
    ['fecha_sesion', 'Fecha y lugar', 't', ''],
    ['entrega', 'Plazo de entrega', 't', '10 días hábiles'],
    ['precio', 'Precio', 'm', ''],
    ['anticipo', 'Anticipo', 'p', '50'],
    ['uso', 'Uso autorizado del material', 'x', 'portadas, prensa, redes sociales, plataformas digitales, carteles y mercancía del artista'],
    ['plazo_uso', 'Plazo de uso', 't', '10 años']
  ],
  cl: [
    ['OBJETO', '{B} realizará para {A} el siguiente servicio: {servicio}, el {fecha_sesion}, y entregará: {entregables}, dentro de un plazo de {entrega}.'],
    ['PRECIO', '{A} pagará {precio}: el {anticipo} para apartar la fecha y el resto a la entrega. Los gastos de locación, maquillaje, vestuario o permisos se cubrirán aparte si así se acuerda.'],
    ['DERECHOS DE USO', '{B} es autor de las fotografías y videos. Una vez pagado el precio, {B} otorga a {A} una licencia para usarlos en: {uso}, durante {plazo_uso}, en todo el mundo. La venta del material a terceros o su uso en publicidad de marcas requerirá autorización y pago adicional.'],
    ['CRÉDITO', '{A} dará crédito a {B} cuando la plataforma o el medio lo permita.'],
    ['PORTAFOLIO', '{B} podrá usar el material en su portafolio a partir del lanzamiento o con autorización de {A}.'],
    ['RESPALDO', '{B} conservará los archivos originales al menos un año después de la entrega.'],
    ['@ia'], ['@impuestos'], ['@indep']
  ] });

L.push({ id: 'promocion', cat: 'imagen', t: 'Contrato de servicios de promoción y relaciones públicas',
  d: 'Agencia o profesional que promueve un lanzamiento en medios, redes y playlists, sin prácticas fraudulentas.',
  partes: [['A', 'EL CLIENTE', 'artista'], ['B', 'LA AGENCIA']],
  campos: [
    ['proyecto', 'Lanzamiento', 't', '{titulo}'],
    ['servicios', 'Servicios', 'x', 'envío a medios y curadores, entrevistas, campaña en redes sociales, reporte de resultados'],
    ['periodo', 'Periodo de campaña', 't', '6 semanas'],
    ['precio', 'Honorarios', 'm', ''],
    ['pauta', 'Presupuesto de anuncios (aparte)', 'm', '0'],
    ['reportes', 'Frecuencia de reportes', 't', 'semanal']
  ],
  cl: [
    ['OBJETO', '{B} prestará a {A} los siguientes servicios de promoción para el lanzamiento «{proyecto}»: {servicios}, durante {periodo}.'],
    ['HONORARIOS Y PAUTA', '{A} pagará a {B} {precio} por los servicios. El presupuesto de anuncios pagados, de {pauta}, se ejercerá solo con aprobación de {A}, con acceso de {A} a las cuentas publicitarias y a sus facturas.'],
    ['RESULTADOS', '{B} se obliga a realizar las gestiones con diligencia, pero no garantiza resultados específicos (reproducciones, entrevistas o lugares en listas). Entregará reportes con frecuencia {reportes}, con evidencia de los envíos y resultados.'],
    ['PRÁCTICAS PROHIBIDAS', '{B} no usará reproducciones artificiales, compra de seguidores, granjas de cuentas ni pagos a curadores a cambio de colocar canciones en listas de reproducción, prácticas prohibidas por las plataformas. Si lo hiciera, devolverá lo cobrado y responderá por los daños.'],
    ['MATERIALES Y CUENTAS', 'Los textos, fotos y videos que se produzcan para la campaña pertenecerán a {A} una vez pagados. Las cuentas de redes sociales siguen siendo de {A}; los accesos que se entreguen a {B} se revocarán al terminar.'],
    ['@confidencial'], ['@impuestos'], ['@indep']
  ] });

L.push({ id: 'mercancia', cat: 'imagen', t: 'Licencia de marca y diseño para mercancía',
  d: 'Un fabricante produce y vende mercancía con el nombre, logotipo o arte del artista a cambio de regalías.',
  partes: [['A', 'EL LICENCIANTE', 'artista'], ['B', 'EL LICENCIATARIO']],
  campos: [
    ['elementos', 'Elementos licenciados', 'x', 'nombre artístico, logotipo y arte del álbum'],
    ['productos', 'Productos', 'x', 'playeras, sudaderas, gorras y pósters'],
    ['canales', 'Canales de venta', 't', 'tienda en línea, conciertos y tiendas físicas'],
    ['regalia', 'Regalía sobre precio de venta neto', 'p', '15'],
    ['minimo', 'Regalía mínima garantizada por año', 'm', ''],
    ['plazo', 'Plazo (años)', 'n', '2'],
    ['territorio', 'Territorio', 't', 'México']
  ],
  cl: [
    ['OBJETO', '{A} otorga a {B} una licencia no exclusiva para usar {elementos} en los siguientes productos: {productos}, para su venta en {canales}, en {territorio}, durante {plazo} años.'],
    ['APROBACIÓN DE MUESTRAS', 'Antes de fabricar, {B} enviará diseños y una muestra de cada producto para la aprobación por escrito de {A}. Los productos deberán ser de buena calidad, fabricados de forma lícita y con materiales seguros.'],
    ['REGALÍAS', '{B} pagará a {A} el {regalia} del precio de venta neto de cada producto vendido, con una regalía mínima garantizada de {minimo} por año, que se pagará por adelantado y se descontará de las regalías del mismo año.'],
    ['@auditoria', { pagador: '{B}', receptor: '{A}', periodo: 'trimestrales' }],
    ['PROPIEDAD', 'Las marcas, logotipos y diseños son propiedad de {A}. {B} no adquiere derechos sobre ellos ni podrá registrarlos a su nombre. Si {A} tiene registrada su marca ante el IMPI, {B} usará el símbolo correspondiente.'],
    ['FIN DE LA LICENCIA', 'Al terminar, {B} tendrá noventa días para vender el inventario existente, pagando las regalías, y después dejará de usar los elementos licenciados.'],
    ['@impuestos'], ['@indep']
  ],
  notas: ['Registrar el nombre artístico como marca ante el IMPI protege la mercancía; también puedes reservarlo ante INDAUTOR como reserva de derechos.'] });
})();
(() => {
const L = window.CONTRATOS.lista;

L.push({ id: 'banda', cat: 'negocio', t: 'Acuerdo entre integrantes de banda',
  d: 'Reglas internas del grupo: nombre, ingresos, decisiones, gastos, salida de integrantes y canciones.',
  partes: [['A', 'INTEGRANTE 1', 'artista'], ['B', 'INTEGRANTE 2'], ['C', 'INTEGRANTE 3']],
  campos: [
    ['nombre_banda', 'Nombre de la banda', 't', '{artista}'],
    ['otros', 'Otros integrantes (nombre y participación)', 'x', ''],
    ['reparto', 'Reparto de ingresos de la banda', 'x', 'partes iguales entre todos los integrantes, después de gastos'],
    ['fondo', 'Fondo común (% de cada ingreso)', 'p', '10'],
    ['decisiones', 'Forma de decidir', 's:por mayoría|por unanimidad|por mayoría, salvo nombre, contratos de más de un año y nuevos integrantes que requieren unanimidad', 'por mayoría, salvo nombre, contratos de más de un año y nuevos integrantes que requieren unanimidad'],
    ['titular_nombre', 'Si la banda se separa, el nombre pertenece a', 't', 'todos los fundadores en conjunto; nadie podrá usarlo sin el acuerdo de la mayoría'],
    ['marca', 'Titular del registro de marca ante el IMPI', 't', 'todos los integrantes en copropiedad']
  ],
  cl: [
    ['OBJETO', 'LAS PARTES forman la agrupación musical «{nombre_banda}» y establecen las reglas para su trabajo conjunto. Otros integrantes: {otros}.'],
    ['INGRESOS Y FONDO COMÚN', 'Los ingresos de la agrupación por presentaciones, regalías de grabaciones, patrocinios, mercancía y redes sociales se repartirán así: {reparto}. Antes del reparto se apartará un {fondo} para un fondo común destinado a equipo, producción y promoción, administrado por quien designe la mayoría, con cuentas mensuales a todos.'],
    ['CANCIONES', 'Los derechos de autor de cada canción pertenecen a quienes la compusieron, en los porcentajes que firmen en un acuerdo de coautoría por cada obra. Pertenecer a la banda no da derechos de autor sobre canciones que no se compusieron.'],
    ['GRABACIONES', 'Las grabaciones financiadas con el fondo común o por la banda pertenecen a todos los integrantes que participaron, en partes iguales, salvo acuerdo distinto por escrito.'],
    ['DECISIONES', 'Las decisiones se tomarán {decisiones}. Ningún integrante podrá firmar contratos a nombre de la banda sin autorización por escrito de los demás.'],
    ['NOMBRE Y MARCA', 'El nombre y el logotipo de la banda pertenecen a: {titular_nombre}. Titular del registro de marca: {marca}.'],
    ['SALIDA DE UN INTEGRANTE', 'Quien deje la banda conservará sus regalías sobre las grabaciones y canciones en las que participó, y sus derechos sobre los ingresos generados hasta su salida. No podrá usar el nombre de la banda y se le liquidará su parte del fondo común y del equipo comprado en común, al valor que acuerden o, a falta de acuerdo, al que fije un perito.'],
    ['NUEVOS INTEGRANTES Y MÚSICOS INVITADOS', 'Los nuevos integrantes deberán adherirse por escrito a este acuerdo. Los músicos invitados o de apoyo se contratarán como músicos de sesión y no serán integrantes.'],
    ['CONDUCTA Y COMPROMISOS', 'Cada integrante se compromete a asistir puntualmente a ensayos, sesiones y presentaciones, y a informar con anticipación sus ausencias. Las faltas graves reiteradas podrán ser motivo de separación por decisión de los demás.'],
    ['@ia'], ['@confidencial']
  ],
  notas: ['Si la banda factura como empresa, conviene constituir una sociedad (S.A.S., S. de R.L. o S.C.) con asesoría de un contador.'] });

L.push({ id: 'colaboracion', cat: 'negocio', t: 'Acuerdo de colaboración entre artistas (feat.)',
  d: 'Participación de un artista invitado en una canción: créditos, reparto de máster y obra, video y promoción.',
  partes: [['A', 'EL ARTISTA PRINCIPAL', 'artista'], ['B', 'EL ARTISTA INVITADO']],
  campos: [
    ['cancion', 'Canción', 't', '{titulo}'],
    ['credito', 'Crédito', 't', '{artista} feat. {B_nombre}'],
    ['master_b', 'Participación del invitado en el máster', 'p', '30'],
    ['autoria', 'Participación del invitado en la obra', 't', 'según el acuerdo de coautoría firmado por separado'],
    ['pago', 'Pago fijo al invitado (opcional)', 'm', '0'],
    ['sello_b', 'Sello del invitado y permiso (si aplica)', 't', 'no aplica'],
    ['lanzamiento', 'Fecha prevista de lanzamiento', 'f', '{estreno}']
  ],
  cl: [
    ['OBJETO', '{B} participará como artista invitado en la canción «{cancion}» de {A}, que se publicará con el crédito «{credito}» en todas las plataformas.'],
    ['MÁSTER', '{A} es productor y titular del máster. {B} recibirá el {master_b} de los ingresos netos del máster, que podrá cobrar mediante la división de regalías de la distribuidora o con estados de cuenta semestrales. Pago fijo adicional: {pago}.'],
    ['OBRA MUSICAL', 'Participación de {B} en la composición: {autoria}.'],
    ['AUTORIZACIONES', 'Sello de {B}: {sello_b}. Si {B} tiene contrato con un sello, entregará su autorización antes del lanzamiento.'],
    ['LANZAMIENTO Y PROMOCIÓN', 'La fecha prevista es el {lanzamiento}. Ambos artistas publicarán la canción en sus redes en la fecha acordada y participarán de buena fe en la promoción. Cualquier remix o nueva versión con la voz de {B} requerirá su autorización.'],
    ['VIDEO Y PRESENTACIONES', 'Si se graba un video, LAS PARTES acordarán su participación y costos por separado. Cada artista podrá interpretar la canción en sus conciertos; la aparición conjunta en vivo se pactará en cada caso.'],
    ['@morales'], ['@ia']
  ] });

L.push({ id: 'servicios-profesionales', cat: 'negocio', t: 'Contrato de prestación de servicios profesionales',
  d: 'Modelo general para contratar a un profesional independiente (diseñador, community manager, arreglista, tour manager).',
  partes: [['A', 'EL CLIENTE', 'estudio'], ['B', 'EL PRESTADOR']],
  campos: [
    ['servicios', 'Servicios', 'x', ''],
    ['entregables', 'Entregables', 'x', ''],
    ['honorarios', 'Honorarios', 'm', ''],
    ['forma_pago', 'Forma de pago', 't', 'mensual, contra CFDI'],
    ['vigencia', 'Vigencia', 't', '3 meses'],
    ['propiedad', 'Propiedad de lo producido', 's:del cliente una vez pagado|del prestador, con licencia de uso al cliente', 'del cliente una vez pagado']
  ],
  cl: [
    ['OBJETO', '{B} prestará a {A} los siguientes servicios profesionales: {servicios}, con los siguientes entregables: {entregables}.'],
    ['HONORARIOS', '{A} pagará a {B} {honorarios}, en forma {forma_pago}.'],
    ['VIGENCIA', 'El contrato estará vigente durante {vigencia}. Cualquiera de LAS PARTES podrá darlo por terminado con aviso de quince días naturales, pagándose los servicios prestados hasta esa fecha.'],
    ['RESULTADOS', 'Propiedad de los materiales producidos: {propiedad}. Si los materiales son obras protegidas, el prestador conserva el derecho a ser mencionado como autor.'],
    ['DILIGENCIA', '{B} prestará los servicios con la diligencia y la calidad propias de su profesión, con sus propios medios y horarios, y coordinará con {A} los tiempos de entrega.'],
    ['@confidencial'], ['@ia'], ['@impuestos'], ['@indep']
  ],
  notas: ['Si el prestador tendrá horario fijo, subordinación y pago periódico por tiempo, la relación puede ser laboral aunque el contrato diga lo contrario; consulta a un especialista.'] });

L.push({ id: 'adeudo', cat: 'negocio', t: 'Reconocimiento de adeudo y plan de pagos',
  d: 'Documento para formalizar una deuda (sesiones de estudio, producción, préstamo de equipo) y su calendario.',
  partes: [['A', 'EL ACREEDOR', 'estudio'], ['B', 'EL DEUDOR', 'artista']],
  campos: [
    ['monto', 'Monto adeudado', 'm', ''],
    ['concepto', 'Concepto', 'x', ''],
    ['pagos', 'Calendario de pagos', 'x', '6 pagos mensuales iguales, el día 5 de cada mes'],
    ['interes', 'Interés moratorio mensual', 'p', '2'],
    ['retencion', '¿Qué conserva el acreedor mientras no se pague?', 't', 'los archivos finales del proyecto']
  ],
  cl: [
    ['RECONOCIMIENTO', '{B} reconoce que debe a {A} la cantidad de {monto} por el siguiente concepto: {concepto}, y que dicha cantidad es líquida y exigible.'],
    ['PLAN DE PAGOS', '{B} pagará la deuda conforme a este calendario: {pagos}, mediante transferencia a la cuenta que indique {A}. Podrá pagar por adelantado sin penalización.'],
    ['MORA', 'Si {B} no paga en la fecha pactada, causará un interés moratorio del {interes} mensual sobre la cantidad vencida. Si deja de pagar dos pagos consecutivos, {A} podrá exigir el saldo total.'],
    ['MATERIALES', 'Mientras no se cubra el total, {A} conservará {retencion} y {B} no podrá explotar comercialmente el material relacionado con la deuda.'],
    ['FINIQUITO', 'Cubierto el total, {A} entregará a {B} una constancia de pago y los materiales retenidos.']
  ],
  notas: ['Para mayor fuerza, se puede firmar además un pagaré por el mismo monto.'] });

L.push({ id: 'menores', cat: 'negocio', t: 'Autorización de padres o tutores para menores de edad',
  d: 'Consentimiento de quien ejerce la patria potestad para la participación de un menor en grabaciones, shows o contenidos.',
  partes: [['A', 'EL PADRE, MADRE O TUTOR'], ['B', 'EL PRODUCTOR', 'estudio']],
  campos: [
    ['menor', 'Nombre completo del menor', 't', ''],
    ['edad', 'Edad del menor', 'n', ''],
    ['actividad', 'Actividad autorizada', 'x', 'grabación de voz en el estudio y sesión de fotos para el lanzamiento'],
    ['fechas', 'Fechas y horarios', 't', ''],
    ['acompanante', 'Adulto responsable que lo acompañará', 't', ''],
    ['pago', 'Pago para el menor', 'm', '0'],
    ['destino', 'A quién o a qué cuenta se paga', 't', 'cuenta a nombre del menor o de su tutor, para su beneficio']
  ],
  carta: true,
  cl: [
    ['AUTORIZACIÓN', '{A}, en ejercicio de la patria potestad o tutela sobre {menor}, de {edad} años de edad, autoriza su participación en: {actividad}, en las fechas y horarios siguientes: {fechas}.'],
    ['CUIDADO DEL MENOR', 'El menor estará acompañado en todo momento por {acompanante}. {B} garantizará un ambiente seguro, descansos adecuados, horarios compatibles con su educación y que no realizará actividades que pongan en riesgo su salud, su desarrollo o su moral, conforme a la legislación de protección de niñas, niños y adolescentes y a la Ley Federal del Trabajo.'],
    ['PAGO', 'La participación tendrá un pago de {pago}, que se depositará en: {destino}.'],
    ['IMAGEN, VOZ E INTELIGENCIA ARTIFICIAL', 'La imagen y la voz del menor solo se usarán para el proyecto autorizado. Queda prohibido usarlas en publicidad de terceros o con sistemas de inteligencia artificial sin una nueva autorización por escrito de {A}.'],
    ['REVOCACIÓN', '{A} podrá revocar esta autorización por escrito en cualquier momento, sin perjuicio de los materiales ya realizados conforme a ella.']
  ],
  notas: ['La Ley Federal del Trabajo prohíbe el trabajo de menores de 15 años y establece condiciones especiales entre 15 y 18; consulta los requisitos antes de contratar a un menor.'] });

L.push({ id: 'confidencialidad', cat: 'negocio', t: 'Acuerdo de confidencialidad',
  d: 'Protege canciones inéditas, maquetas, fechas de lanzamiento y negociaciones antes de compartirlas.',
  partes: [['A', 'LA PARTE REVELADORA', 'artista'], ['B', 'LA PARTE RECEPTORA']],
  campos: [
    ['proposito', 'Propósito de compartir la información', 'x', 'evaluar una posible colaboración en el lanzamiento de nuevas canciones'],
    ['informacion', 'Información confidencial', 'x', 'canciones y maquetas inéditas, letras, fechas de lanzamiento, contratos y estrategias'],
    ['plazo', 'Duración de la obligación (años)', 'n', '3'],
    ['pena', 'Pena convencional por incumplimiento', 'm', '']
  ],
  cl: [
    ['OBJETO', '{A} compartirá con {B} la siguiente información: {informacion}, con el único propósito de {proposito}.'],
    ['OBLIGACIONES', '{B} mantendrá la información en estricta reserva, solo la compartirá con las personas de su equipo que necesiten conocerla y que estén obligadas a guardar el mismo secreto, y no la publicará, filtrará, copiará ni usará para otro fin. En particular, no compartirá audios inéditos en redes sociales, servicios de mensajería públicos ni plataformas de inteligencia artificial.'],
    ['EXCEPCIONES', 'No es confidencial la información que ya sea pública sin culpa de {B}, que {B} conociera antes o que deba revelar por orden de autoridad, avisándolo antes a {A} si la ley lo permite.'],
    ['DURACIÓN', 'Esta obligación durará {plazo} años a partir de la firma, aun si no se concreta la colaboración.'],
    ['DEVOLUCIÓN', 'Al terminar la relación o a solicitud de {A}, {B} borrará o devolverá la información y sus copias.'],
    ['PENA CONVENCIONAL', 'Si {B} incumple, pagará a {A} una pena convencional de {pena}, sin perjuicio de las demás acciones legales que correspondan.']
  ] });
})();
