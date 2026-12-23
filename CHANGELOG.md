# Changelog

## 5.4.1

- Groups follow their branch: a group whose cards are all hidden by collapsing a branch is hidden with them, and comes back when you expand it. A group that also holds other cards stays. Thanks to stone18jo for the report.

## 5.4.0

- **Text stays readable when you zoom out.** Obsidian replaces the text of every card with a gray block below 31 %. Now each card keeps its text at any zoom, in larger letters as you move away; if it does not all fit, you see the beginning. The smallest size on screen can be set, and the feature can be turned off. The canvas file is not changed.
- **Better arranging.** Each family of cards starts at the same distance from its parent, so one very wide card no longer pushes away its whole level; families that nearly line up share a column; branches sit as close as their cards allow, and maps take less room.
- Automatic alignment moves a neighboring map only when their cards would overlap, and only as much as needed.
- **Shorter card menu**, showing only what applies to that card. Style, background, map direction and alignment mode live in the tools panel (and in the command palette).
- The collapse buttons keep a usable size when zoomed out.

## 5.3.0

- **Cards fit their text.** While you type in a card of a map, it grows with the text; when you finish, it takes the width and height its text needs; long lines wrap at a width that grows with the text size. Double-clicking any edge of a card now fits it in both directions (Obsidian only fits the height, or only narrows it). New commands and menu items fit the selected cards or every card of the map. Can be turned off in the settings.
- Card text can be made up to 16 px larger (it stopped at 6).
- **Arrange** in the tools panel, and *Arrange the branch* and *Sort children* in the card menu, act on the chosen card and its children; the rest of the map stays where it is. With nothing selected, *Arrange* still arranges the whole map.

## 5.2.2

- Styles no longer use the CSS `:has()` selector, which is slow to re-evaluate. Cards that show an image, a video or a web page are marked by the plugin instead.
- Fixed: in the Classic and Night styles, a card you were typing in was drawn as if it held an embedded page.

## 5.2.1

- The interface language now comes only from Obsidian's public API; the plugin no longer reads Obsidian's local storage.
- Releases carry signed build provenance (artifact attestations) for main.js, manifest.json and styles.css.

## 5.2.0

First public release. The plugin was called Canvas Mindmap Tools while it was private; canvases and settings made with it keep working.

- **Snapshots.** Keep the map as it is at a given moment, by hand or automatically (once a day or once a week, only when it changed). A history panel shows them on a timeline with what changed between versions; snapshots open read-only and can be restored, and restoring saves the current version first.
- **Arrows that stay tidy.** While you drag a card, its arrows switch to the sides that face each other, live; a card right above or below another is joined from the top or the bottom. Optional smooth curves replace the tight hooks Obsidian draws between nearby cards.
- Read-only canvases (snapshots, or canvases you lock) are never changed by the plugin.
- English and Spanish interface. It follows Obsidian's language, or the one you pick in the settings.
- Keyboard creation and navigation only act on cards that belong to a map; loose cards keep Obsidian's behavior.
- Dropping a card next to another one only attaches it when one of the two already belongs to a map.
- A fresh install no longer changes the text size or the opening zoom of your canvases.
- No default hotkeys: assign your own in Settings → Hotkeys.
- Exports are written through the Vault API.
- Unloading the plugin removes everything it added to the canvas.

## 5.0.0

- Fixed arrows left behind after re-attaching a branch, cards lost while the map was being rearranged, and parents changing when a card had more than one incoming arrow.
- Export to FreeMind (.mm), OPML and Markdown.
- The outline no longer rewrites a card's Markdown when you only pass through it.
