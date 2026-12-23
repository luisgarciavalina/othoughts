// Los grupos se esconden y vuelven con la rama que contienen.
const k = require('./helpers/kit.js');
const { ok, T } = k;
const fake = require('./helpers/fakeobs.js');

const conGrupo = (ids, mode) => {
	const m = k.mapaBase();
	const h = m.nodes.filter((n) => ids.includes(n.id));
	const x = Math.min(...h.map((n) => n.x)) - 20;
	const y = Math.min(...h.map((n) => n.y)) - 40;
	m.nodes.unshift({ id: 'G', type: 'group', label: 'g', x, y,
		width: Math.max(...h.map((n) => n.x + n.width)) - x + 20, height: Math.max(...h.map((n) => n.y + n.height)) - y + 20 });
	const s = k.setup(m);
	s.plugin.mapState(s.canvas).mode = mode || 'manual';
	s.toggle = (id) => { s.plugin.toggleCollapse(s.canvas.nodes.get(id)); fake.runFrames(); };
	return s;
};
const cajas = (c) => c.getData().nodes.map((n) => [n.id, n.x, n.y, n.width, n.height].join()).sort().join(';');
const miembros = (c) => (T.groupMembership(c.getData()).get('G') || []).slice().sort().join();

{
	const { canvas, toggle } = conGrupo(['A1', 'A2']);
	const antes = cajas(canvas);
	toggle('A');
	ok(!canvas.nodes.has('G') && !canvas.nodes.has('A1'), 'al colapsar la rama, su grupo se esconde con ella');
	ok(T.hiddenCards(canvas.nodes.get('A').unknownData[T.PAYLOAD_KEY]) === 2, 'el contador cuenta tarjetas, no grupos');
	toggle('A');
	ok(cajas(canvas) === antes, 'al expandir, todo vuelve exactamente a su lugar');
}
{
	const { canvas, toggle } = conGrupo(['A', 'A1', 'A2']);
	toggle('A');
	ok(canvas.nodes.has('G'), 'si el grupo incluye la tarjeta que se colapsa, se queda');
	toggle('A');
	toggle('R');
	ok(!canvas.nodes.has('G'), 'y se esconde al colapsar mas arriba');
	toggle('R');
	ok(canvas.nodes.has('G') && canvas.nodes.has('A1'), 'y vuelve');
}
for (const mode of ['partial', 'full']) {
	const { canvas, plugin, toggle } = conGrupo(['A1', 'A2'], mode);
	for (let i = 0; i < 3; i++) { toggle('A'); toggle('A'); }
	ok(miembros(canvas) === 'A1,A2', 'con alineacion automatica (' + mode + '), el grupo vuelve con sus tarjetas y ninguna ajena');
	plugin.collapseToLevel(2); fake.runFrames();
	ok(!canvas.nodes.has('G'), 'mostrar 2 niveles tambien lo esconde');
	plugin.expandAll(); fake.runFrames();
	ok(miembros(canvas) === 'A1,A2', 'y expandir todo lo trae de vuelta');
	plugin.collapseAll(); plugin.expandAll(); fake.runFrames();
	ok(miembros(canvas) === 'A1,A2', 'colapsar todo y expandir todo, tambien');
}
k.fin();
