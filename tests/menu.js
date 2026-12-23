// El menu contextual: corto, y solo con lo que sirve para esa tarjeta.
const k = require('./helpers/kit.js');
const { ok, T } = k;
const { Menu } = require('./helpers/obsidian-stub.js');

class RecItem {
	setTitle(v) { this.title = v; return this; }
	setIcon() { return this; }
	setChecked() { return this; }
	setIsLabel() { return this; }
	onClick(f) { this.click = f; return this; }
	setSubmenu() { this.sub = new RecMenu(); return this.sub; }
}
class RecMenu {
	constructor() { this.items = []; }
	addItem(f) { const i = new RecItem(); this.items.push(i); f(i); return this; }
	addSeparator() { return this; }
	titles() { return this.items.map((i) => i.title); }
}
Menu.prototype.addItem = function (f) { f(new RecItem()); return this; };

const { canvas, plugin } = k.setup(k.mapaBase());
const menuOf = (...ids) => { const m = new RecMenu(); plugin.buildBranchMenu(m, ids.map((id) => canvas.nodes.get(id))); return m; };
const rama = menuOf('A');
ok(rama.items.length === 5, 'una rama: 5 entradas (' + rama.titles().join(' / ') + ')');
const hoja = menuOf('A1');
ok(hoja.items.length === 3 && !hoja.titles().some((x) => /olapsar|rganizar/.test(x)), 'una hoja no ofrece colapsar ni organizar (' + hoja.titles().join(' / ') + ')');
ok(menuOf('S').items.length === 2, 'una tarjeta suelta: 2 entradas');
ok(menuOf('A', 'B').titles().filter((x) => /\(2\)$/.test(x)).length === 4, 'con dos ramas, las acciones avisan que son para las dos');
ok(rama.items.filter((i) => i.sub).every((i) => i.sub.items.length <= 10), 'ningun submenu pasa de 10 entradas');
k.fin();
