// Cajas a la medida del texto: medir como Obsidian, estimar cuando no se puede
// medir, que lado queda quieto, y cuando se ajusta solo (al terminar de editar).
const k = require('./helpers/kit.js');
const { ok, T } = k;

console.log('\n--- el texto como se lee');
ok(T.plainLine('## **Hola** [[Nota|mundo]]') === 'Hola mundo', 'saca marcas de titulo, negrita y enlaces');
ok(T.plainLine('- [ ] tarea con `codigo`') === '• tarea con codigo', 'una lista queda con su vineta');
ok(T.plainLine('ver [esto](https://x.y) y *aquello*') === 'ver esto y aquello', 'los enlaces muestran solo su texto');

console.log('\n--- estimar el tamano (cajas fuera de la pantalla)');
{
	const mide = (s) => s.length * 10;                  // 10 px por letra, para hacer cuentas
	const lim = T.fitBounds(20);
	ok(lim.min === 60 && lim.max === 320, 'con letra de 20 px: entre 60 y 320 px de ancho (' + lim.min + '-' + lim.max + ')');
	ok(T.fitBounds(40).max === 640 && T.fitBounds(100).max === 1000, 'el ancho maximo crece con la letra, hasta 1000');
	const corta = T.estimateCardSize('Sentido', 20, lim, mide);
	ok(corta.width === 106 && corta.height === 62, 'una palabra: la caja la abraza (' + corta.width + 'x' + corta.height + ')');
	const larga = T.estimateCardSize('Un texto de ejemplo bastante largo que no entra en un solo renglon de la caja', 20, lim, mide);
	ok(larga.width <= lim.max && larga.width > 250, 'un renglon largo llega al ancho maximo (' + larga.width + ')');
	ok(larga.height >= 30 * 3 + 32, 'y se parte en varios renglones (' + larga.height + ' de alto)');
	const dos = T.estimateCardSize('uno\n\ndos', 20, lim, mide);
	ok(dos.height === 30 + 20 + 30 + 32, 'un parrafo aparte suma su renglon y el espacio entre parrafos');
	const titulo = T.estimateCardSize('# Grande', 20, lim, mide);
	ok(titulo.height > corta.height && titulo.width > T.estimateCardSize('Grande', 20, lim, mide).width, 'un titulo ocupa mas');
	const tiny = T.estimateCardSize('A', 20, lim, mide);
	ok(tiny.width === lim.min, 'una letra sola no deja la caja mas angosta que el minimo');
}

console.log('\n--- que queda quieto al cambiar el tamano');
{
	const viejo = { x: 100, y: 100, width: 300, height: 100 };
	const nuevo = { width: 200, height: 60 };
	const der = T.anchoredRect(viejo, nuevo, T.fitAnchor('right', 1, false));
	ok(der.x === 100 && der.y === 120, 'rama a la derecha: el lado izquierdo (el de la flecha) no se mueve, y queda centrada en alto');
	const izq = T.anchoredRect(viejo, nuevo, T.fitAnchor('both-h', -1, false));
	ok(izq.x + izq.width === 400, 'rama a la izquierda: queda fijo el lado derecho');
	const abajo = T.anchoredRect(viejo, nuevo, T.fitAnchor('down', 1, false));
	ok(abajo.y === 100 && abajo.x === 150, 'mapa hacia abajo: queda fijo el borde de arriba, centrada en ancho');
	const arriba = T.anchoredRect(viejo, nuevo, T.fitAnchor('up', -1, false));
	ok(arriba.y + arriba.height === 200, 'mapa hacia arriba: queda fijo el borde de abajo');
	const raiz = T.anchoredRect(viejo, nuevo, T.fitAnchor('right', 1, true));
	ok(raiz.x === 150 && raiz.y === 120, 'la raiz se achica hacia su centro');
}

console.log('\n--- medir como Obsidian (doble clic en un borde)');
{
	// Una caja de mentira que se comporta como la de Obsidian 1.15: el texto se
	// parte segun el ancho, abajo ajusta el alto, a la derecha angosta sin sumar renglones.
	const caja = (letras) => {
		const n = { width: 250, height: 60, renders: 0 };
		const renglones = (w) => Math.ceil(letras * 10 / Math.max(1, w - 32));
		n.resize = (r) => { n.width = r.width; n.height = r.height; };
		n.render = () => { n.renders++; };
		n.child = { previewMode: { renderer: { previewEl: { isShown: () => n.visible !== false } } } };
		n.onResizeDblclick = (evt, lado) => {
			if (lado === 'bottom') n.height = renglones(n.width) * 30 + 32;
			if (lado === 'right') {
				const r = renglones(n.width);
				let lo = 0;
				let hi = n.width;
				while (hi - lo > 1) { const m = Math.round((lo + hi) / 2); if (renglones(m) > r) lo = m; else hi = m; }
				n.width = hi;
			}
		};
		return n;
	};
	const lim = { min: 60, max: 400 };
	const una = caja(8);
	const m1 = T.measureCardNative(una, lim);
	ok(m1 && m1.width === 112 && m1.height === 62, 'una palabra: angosta y de un renglon (' + JSON.stringify(m1) + ')');
	ok(una.width === 250 && una.height === 60, 'y la caja queda como estaba hasta que se aplica');
	const muchas = caja(90);
	const m2 = T.measureCardNative(muchas, lim);
	ok(m2 && m2.height === 3 * 30 + 32 && m2.width <= 400 && m2.width > 300, 'texto largo: tres renglones del ancho justo (' + JSON.stringify(m2) + ')');
	const oculta = caja(8);
	oculta.visible = false;
	ok(T.measureCardNative(oculta, lim) === null, 'si el texto no esta dibujado, no mide');
	ok(T.measureCardNative({ width: 1, height: 1 }, lim) === null, 'ni en una version de Obsidian sin ese metodo');
}

console.log('\n--- ajustar las cajas de un mapa');
{
	const { canvas, plugin } = k.setup(k.mapaBase());
	const a1 = canvas.nodes.get('A1');
	a1.unknownData.text = 'Una idea bastante larga que no entra en un solo renglon de la caja';
	a1.width = 600; a1.height = 40;
	const x0 = a1.x;
	canvas.selectOnly(a1);
	plugin.fitToText('selection');
	ok(a1.width < 600 && a1.height > 40, 'la caja toma el ancho y el alto de su texto (' + a1.width + 'x' + a1.height + ')');
	ok(a1.x === x0, 'en un mapa hacia la derecha, el lado de la flecha no se mueve');
	ok(canvas.getData().nodes.find((n) => n.id === 'A1').width === a1.width, 'y queda guardada en el canvas');
	const antes = JSON.stringify(canvas.getData());
	plugin.fitToText('selection');
	ok(JSON.stringify(canvas.getData()) === antes, 'ajustar dos veces no cambia nada');
}
{
	const { canvas, plugin } = k.setup(k.mapaBase());
	const img = canvas.nodes.get('IMG');
	const antes = JSON.stringify(img.getData());
	canvas.selectOnly(img);
	plugin.fitToText('selection');
	ok(JSON.stringify(img.getData()) === antes, 'una imagen o un archivo no se tocan');
	const r = canvas.nodes.get('R');
	r.unknownData.text = '![[foto.png]]';
	ok(plugin.fitCards(canvas, ['R']) === 0, 'una tarjeta con una imagen incrustada tampoco');
	r.unknownData.text = '   ';
	ok(plugin.fitCards(canvas, ['R']) === 0, 'ni una vacia');
	canvas.setReadonly(true);
	r.unknownData.text = 'Una raiz con texto largo para que haya algo que ajustar en la caja';
	ok(plugin.fitCards(canvas, ['R']) === 0, 'ni un canvas en solo lectura (una instantanea)');
}
{
	const { canvas, plugin } = k.setup(k.mapaBase());
	plugin.fitToText('map');
	const fuera = ['S', 'IMG'].every((id) => {
		const base = k.mapaBase().nodes.find((n) => n.id === id);
		const n = canvas.nodes.get(id);
		return n.width === base.width && n.height === base.height;
	});
	ok(fuera, 'ajustar todo el mapa deja quietas las tarjetas sueltas');
}

console.log('\n--- al terminar de editar');
{
	const { canvas, plugin } = k.setup(k.mapaBase());
	k.dropTimers();
	const a2 = canvas.nodes.get('A2');
	const w0 = a2.width;
	a2.startEditing();
	plugin.watchEditing(canvas);
	const h0 = a2.height;
	const x0 = a2.x;
	const otros = () => JSON.stringify(canvas.getData().nodes.filter((n) => n.id !== 'A2').map((n) => [n.id, n.x, n.y]));
	const antesOtros = otros();
	a2.unknownData.text = 'Ahora con mucho mas texto que antes, tanto que tiene que crecer y partirse en renglones';
	plugin.watchEditing(canvas);
	ok(a2.isEditing && (a2.width > w0 || a2.height > h0), 'mientras escribis, la caja crece con el texto (' + w0 + 'x' + h0 + ' -> ' + a2.width + 'x' + a2.height + ')');
	ok(a2.x === x0, 'del lado de la flecha no se mueve');
	ok(otros() === antesOtros, 'y no se reacomoda nada mientras escribis');
	const wGrande = a2.width;
	const hGrande = a2.height;
	a2.unknownData.text = 'Corto';
	plugin.watchEditing(canvas);
	ok(a2.width === wGrande && a2.height === hGrande, 'si borras, no se achica mientras escribis (no salta)');
	a2.setIsEditing(false);
	plugin.watchEditing(canvas);
	k.runTimers();
	ok(a2.width < wGrande && a2.height <= hGrande && !(a2.width === wGrande && a2.height === hGrande), 'al terminar, se ajusta justo a lo que quedo (' + a2.width + 'x' + a2.height + ')');

	const a1 = canvas.nodes.get('A1');
	const foto = JSON.stringify(a1.getData());
	a1.startEditing();
	plugin.watchEditing(canvas);
	a1.setIsEditing(false);
	plugin.watchEditing(canvas);
	k.runTimers();
	ok(JSON.stringify(a1.getData()) === foto, 'si no cambiaste el texto, no se toca');

	const s = canvas.nodes.get('S');
	const fotoS = JSON.stringify(s.getData());
	s.startEditing();
	plugin.watchEditing(canvas);
	s.unknownData.text = 'Una tarjeta suelta que no es parte de ningun mapa pero tiene texto largo';
	plugin.watchEditing(canvas);
	ok(s.width === JSON.parse(fotoS).width, 'una tarjeta suelta no crece mientras escribis');
	s.setIsEditing(false);
	plugin.watchEditing(canvas);
	k.runTimers();
	ok(JSON.stringify(s.getData()) !== fotoS && s.width === JSON.parse(fotoS).width, 'una tarjeta suelta queda del tamano que tenia');

	plugin.settings.fitToText = false;
	const a3 = canvas.nodes.get('B');
	const fotoB = a3.width;
	a3.startEditing();
	plugin.watchEditing(canvas);
	a3.unknownData.text = 'Con la opcion apagada, escribir mucho no cambia el tamano de la caja';
	plugin.watchEditing(canvas);
	a3.setIsEditing(false);
	plugin.watchEditing(canvas);
	k.runTimers();
	ok(a3.width === fotoB, 'con la opcion apagada, nunca');
}

{
	// el editor dice que el texto no entra: la caja crece lo que falta
	const { canvas, plugin } = k.setup(k.mapaBase());
	const a1 = canvas.nodes.get('A1');
	a1.startEditing();
	plugin.watchEditing(canvas);
	const h0 = a1.height;
	const scroller = { scrollHeight: h0 + 45, clientHeight: h0 };
	a1.nodeEl = { querySelector: (sel) => (sel === '.cm-scroller' ? scroller : null), classList: { contains: () => false } };
	plugin.growWhileTyping(canvas, a1);
	ok(a1.height === h0 + 45, 'si el editor tiene que desplazarse, la caja crece lo que falta (' + h0 + ' -> ' + a1.height + ')');
}

console.log('\n--- doble clic en un borde');
{
	const { canvas, plugin } = k.setup(k.mapaBase());
	const a1 = canvas.nodes.get('A1');
	a1.unknownData.text = 'Texto largo para una caja que estaba demasiado angosta y baja';
	a1.width = 120; a1.height = 40;
	canvas.selectOnly(a1);
	const borde = (lado) => ({
		closest: (sel) => (sel === '.canvas-node-resizer' ? { getAttribute: () => lado } : null),
	});
	canvas.wrapperEl = { contains: () => true };
	let cortado = 0;
	const evento = (lado) => ({ target: borde(lado), preventDefault() { cortado++; }, stopPropagation() {} });
	plugin.onEdgeDoubleClick(evento('topleft'));
	ok(a1.width === 120 && cortado === 0, 'en una esquina, queda lo de Obsidian');
	plugin.onEdgeDoubleClick(evento('bottom'));
	ok(a1.width > 120 && a1.height > 40 && cortado === 1, 'en un borde, ancho y alto a la vez (' + a1.width + 'x' + a1.height + ')');
	canvas.selectOnly(canvas.nodes.get('IMG'));
	plugin.onEdgeDoubleClick(evento('right'));
	ok(cortado === 1, 'sobre una imagen, lo de siempre de Obsidian');
}

console.log('\n--- letra');
ok(T.FONT_BUMP_MAX >= 12, 'la letra se puede agrandar bastante mas que antes (hasta +' + T.FONT_BUMP_MAX + ' px)');
{
	const { plugin } = k.setup(k.mapaBase());
	ok(plugin.setFontBump(10) === 10 && plugin.setFontBump(99) === T.FONT_BUMP_MAX, 'el panel respeta el nuevo tope');
}
{
	const { canvas, plugin } = k.setup(k.mapaBase());
	canvas.nodes.get('A1').unknownData.text = 'Una idea bastante larga que no entra en un solo renglon de la caja';
	canvas.nodes.get('A2').unknownData.text = 'Otra idea larga que tampoco entra en un renglon de la caja angosta';
	const tamanos = () => JSON.stringify(canvas.getData().nodes.map((n) => [n.id, n.width, n.height]));
	const antes = tamanos();
	plugin.setFontBump(12);
	plugin.setFontLevels(true);
	k.runTimers();
	ok(tamanos() === antes, 'cambiar la letra no le cambia el tamano a ninguna caja');
	canvas.selectOnly(canvas.nodes.get('A1'));
	plugin.fitToText('selection');
	const despues = JSON.parse(tamanos());
	const cambiaron = despues.filter((d) => JSON.parse(antes).find((a) => a[0] === d[0]).join() !== d.join()).map((d) => d[0]);
	ok(cambiaron.join() === 'A1', 'el boton del panel ajusta solo la tarjeta elegida (cambiaron: ' + cambiaron.join(', ') + ')');
}

k.fin();
