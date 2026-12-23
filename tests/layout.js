// Alineacion automatica: sin tarjetas encimadas, compacta, y cada familia a la
// misma distancia de su madre.
const k = require('./helpers/kit.js');
const { ok, T } = k;

let seed = 7;
const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const S = Object.assign({}, T.DEFAULT_SETTINGS);
let serial = 0;
const card = (w, h, kids) => {
	const n = { id: 'n' + serial++, x: 0, y: serial * 10, w, h, children: kids || [], collapsed: false, parent: null };
	n.children.forEach((c) => { c.parent = n; c.parentEdge = { id: 'e' + c.id }; });
	return n;
};
const all = (n) => [n].concat(...n.children.map(all));
const boxes = (root, pos) => all(root).map((n) => Object.assign({ id: n.id, w: n.w, h: n.h }, pos.get(n.id)));
const overlaps = (bs) => {
	let c = 0;
	for (let i = 0; i < bs.length; i++) for (let j = 0; j < i; j++) {
		const a = bs[i], b = bs[j];
		if (a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h) c++;
	}
	return c;
};
const randomTree = (depth) => card(60 + rnd() * 900, 40 + rnd() * 500,
	depth ? Array.from({ length: Math.floor(rnd() * 5) }, () => randomTree(depth - 1)) : []);

console.log('\n--- nada se encima, en ninguna direccion');
{
	let bad = 0, wrongOrder = 0, lost = 0;
	for (let i = 0; i < 300; i++) {
		const root = randomTree(4);
		for (const dir of Object.keys(T.DIRECTIONS)) {
			const { positions } = T.computeLayout(root, dir, S, i % 2 === 0);
			if (positions.size !== all(root).length) lost++;
			bad += overlaps(boxes(root, positions));
			if (dir === 'right' && i % 2) {
				for (const n of all(root)) for (let q = 1; q < n.children.length; q++) {
					if (positions.get(n.children[q].id).y <= positions.get(n.children[q - 1].id).y) wrongOrder++;
				}
			}
		}
	}
	ok(bad === 0, '300 mapas al azar en las 6 direcciones: ninguna tarjeta encima de otra (' + bad + ')');
	ok(wrongOrder === 0, 'los hermanos conservan su orden');
	ok(lost === 0, 'y ninguna tarjeta se queda sin lugar');
}

console.log('\n--- distancias');
{
	const nieta = card(100, 50);
	const flaca = card(100, 50, [nieta]);
	const nietaLejos = card(100, 50);
	const ancha = card(900, 50, [nietaLejos]);
	const root = card(200, 60, [flaca, ancha]);
	const { positions: p } = T.computeLayout(root, 'right', S);
	ok(p.get(flaca.id).x === p.get(ancha.id).x, 'las hermanas salen de la misma linea');
	ok(p.get(nieta.id).x === p.get(flaca.id).x + 100 + S.levelGap, 'una tarjeta muy ancha no aleja a las hijas de su hermana');
	ok(p.get(nietaLejos.id).x === p.get(ancha.id).x + 900 + S.levelGap, 'pero si a las suyas');
}
{
	const a1 = card(100, 50), b1 = card(100, 50);
	const root = card(200, 60, [card(200, 50, [a1]), card(260, 50, [b1])]);
	const { positions: p } = T.computeLayout(root, 'right', S);
	ok(p.get(a1.id).x === p.get(b1.id).x, 'anchos parecidos: las nietas quedan en la misma columna');
}
{
	const hoja = card(100, 50);
	const rama = card(100, 50, Array.from({ length: 6 }, () => card(100, 50)));
	const root = card(200, 60, [rama, hoja]);
	const { positions: p } = T.computeLayout(root, 'right', S);
	ok(p.get(hoja.id).y - p.get(rama.id).y < 150, 'una hoja se arrima a su hermana en vez de esperar debajo de todas sus sobrinas');
}

console.log('\n--- mapas vecinos (alineacion automatica)');
{
	const uno = [{ x: 0, y: 0, w: 500, h: 100 }, { x: 0, y: 300, w: 100, h: 100 }];
	ok(T.clearanceShift([{ x: 300, y: 300, w: 100, h: 100 }], uno, true, 40) === 0, 'si solo se cruzan los rectangulos, el vecino no se mueve');
	ok(T.clearanceShift([{ x: 300, y: 160, w: 100, h: 100 }], [uno[0]], true, 40) === 0, 'si no se tocan, tampoco');
	ok(T.clearanceShift([{ x: 300, y: 90, w: 100, h: 100 }], [uno[0]], true, 40) === 50, 'si se pisan, se corre lo justo');
}
k.fin();
