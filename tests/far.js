// Letra legible al alejar: cuanto crece la letra y que se muestra.
const k = require('./helpers/kit.js');
const { ok, T } = k;
const { El } = require('./helpers/domlite.js');

const m = (s) => s.length * 0.5;
const fit = (text, w, h, natural, scale) => {
	const lines = T.farText(text);
	return T.farFit(T.wordWidths(lines, m), 0.25, { w, h, pad: 16 }, natural, 9 / scale);
};

console.log('\n--- el texto de la etiqueta');
ok(T.farText('# Titulo\n\n- **uno**\n---\n![[foto.png]]').join('|') === 'Titulo|• uno', 'sin marcas, imagenes ni renglones vacios');

console.log('\n--- la letra');
{
	const corta = fit('Sentido', 400, 120, 25, 0.2);
	ok(corta.px === 45 && !corta.cut, 'al 20 %, la letra crece hasta verse de 9 px, y el texto entra entero');
	const larga = fit('palabra '.repeat(80), 400, 200, 25, 0.15);
	ok(larga.cut && larga.px > 50 && larga.px <= 60 && larga.rows === 2, 'un texto largo muestra el comienzo, con letra legible');
	ok(larga.rows * larga.px * 1.25 <= 200, 'y los renglones entran en la caja');
	const justa = fit('dos palabras mas', 340, 60, 25, 0.3);
	ok(!justa.cut && justa.px >= 25, 'si achicando apenas la letra entra entero, se prefiere eso');
	const baja = fit('Hola', 400, 40, 25, 0.06);
	ok(baja.px <= 32 && baja.rows === 1, 'la letra nunca es mas alta que la caja');
}
ok(T.farScale(0.3) <= 0.3 && T.farScale(0.3) > 0.27, 'el zoom se redondea hacia abajo, a escalones chicos');

console.log('\n--- en el canvas');
{
	const { canvas, plugin } = k.setup(k.mapaBase());
	const n = canvas.nodes.get('A');
	const layer = new El('div'); layer.appendChild(n.nodeEl);
	n.contentEl = new El('div'); n.text = 'Una rama';
	canvas.zoom = 0;
	T.syncFar(canvas, plugin.settings);
	ok(!n.mmFar, 'a tamano normal no hay etiqueta');
	canvas.zoom = -3;
	T.syncFar(canvas, plugin.settings);
	ok(n.mmFar && n.contentEl.classList.contains('mm-far-on') && n.contentEl.textContent === 'Una rama', 'de lejos, la tarjeta muestra su texto en la etiqueta');
	n.text = 'Otra cosa';
	T.syncFar(canvas, plugin.settings);
	ok(n.contentEl.textContent === 'Otra cosa' && n.contentEl.kids.length === 1, 'si el texto cambia, la etiqueta tambien, sin duplicarse');
	n.isEditing = true;
	T.syncFar(canvas, plugin.settings);
	ok(!n.mmFar && !n.contentEl.classList.contains('mm-far-on'), 'mientras se edita, no tapa nada');
	n.isEditing = false;
	T.syncFar(canvas, plugin.settings);
	canvas.zoom = 0;
	T.syncFar(canvas, plugin.settings);
	ok(!n.mmFar && !n.contentEl.kids.length, 'al acercar, se va');
}
k.fin();
