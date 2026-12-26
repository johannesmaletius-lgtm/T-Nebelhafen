// Steuerung: Eingabe → Kern → Speichern → Bild → Text. Der Zustand gilt, bevor eine Zeile läuft.
import { CHAPTERS } from '../chapters';
import type { Chapter } from '../chapters/types';
import { Engine } from '../core/engine';
import { parse, serialize } from '../core/save';
import { archive, newCasebook, readCasebook, recordChapter, recordDocument, restartChapter, type Casebook } from '../core/casebook';
import { CHARS, type Action, type Beat, type CharId, type GameState, type Hotspot, type Mode, type Outcome, type VerbId } from '../core/types';
import { PLATE, frame, pickTarget, type Target } from '../core/view';
import { SceneView, type View } from '../render/scene';
import { art, h, wait } from './dom';
import { AUTO, SLOTS, loadOptions, read, saveOptions, write, type Options } from './store';
import { byFinger, gestures } from './touch';
import { Soundscape } from '../audio/soundscape';
import { journalObjectives } from './journal-objectives';

const VERBS: [VerbId, string][] = [['ansehen', 'Look'], ['nehmen', 'Take'], ['benutzen', 'Use'], ['reden', 'Talk'], ['oeffnen', 'Open'], ['geben', 'Give']];
const NAMES: Record<CharId, string> = { mara: 'Mara', bodo: 'Bodo', ada: 'Ada' };
/** So weit darf ein Finger danebenliegen, in CSS-Pixeln. */
const SLACK = 12;

interface Saved {
  chapter: Chapter;
  state: GameState;
  casebook: Casebook;
}
const resume = (state: GameState): Outcome => ({ state, beats: [], applied: [], ended: false });

export class App {
  private chapter: Chapter = CHAPTERS[0]!;
  private engine = new Engine(this.chapter.content);
  private readonly view = new SceneView();
  private readonly sound = new Soundscape();
  private options: Options = loadOptions();
  private state: GameState | null = null;
  private casebook = newCasebook();
  private panelSerial = 0;
  private verb: VerbId | null = null;
  private item: string | null = null;
  private hover: string | null = null;
  /** Läuft gerade Text oder ein Raumwechsel? Steht auch am Wurzelelement, für Gestaltung und Prüfung. */
  private get busy(): boolean {
    return this.root.hasAttribute('data-laeuft');
  }
  private set busy(on: boolean) {
    this.root.toggleAttribute('data-laeuft', on);
  }
  private advance: ((all: boolean) => void) | null = null;
  private npc: string | null = null;
  private starting = false;
  private warned = false;
  private order = 0;
  /** Raum und Ziel des letzten Klicks: Ein Doppelklick gilt nur, wenn beide Klicks dasselbe treffen. */
  private tapped = ['', ''];
  private said: Beat[] = [];
  private focusBack: HTMLElement | null = null;
  /** Wer gerade spricht; null = niemand, '' = Erzähler. */
  private speaker: string | null = null;
  private left = 0;
  private top = 0;

  private readonly canvas = h('div', { class: 'canvas', 'aria-hidden': 'true' });
  private readonly layer = h('div', { class: 'layer' });
  private readonly spots = h('div', { class: 'spots' });
  private readonly bubble = h('div', { class: 'bubble', 'aria-live': 'polite' });
  private readonly catcher = h('button', { type: 'button', class: 'catcher', 'aria-label': 'Continue', hidden: true });
  private readonly scene = h('section', { class: 'scene', 'aria-label': 'Scene' }, this.canvas, this.layer, h('div', { class: 'korn', 'aria-hidden': 'true' }));
  private readonly sentence = h('p', { class: 'satz', 'aria-live': 'polite' });
  private readonly verbs = h('div', { class: 'verben', role: 'group', 'aria-label': 'Verbs' });
  private readonly bag = h('div', { class: 'inventar', role: 'group', 'aria-label': 'Inventory' });
  private readonly cast = h('div', { class: 'figuren', role: 'group', 'aria-label': 'Characters' });
  private readonly tools = h('nav', { class: 'werkzeug', 'aria-label': 'Game' });
  private readonly topics = h('div', { class: 'themen', hidden: true, role: 'group', 'aria-label': 'Conversation' });
  private readonly hud = h('section', { class: 'hud', 'aria-label': 'Controls' }, this.sentence, this.verbs, this.bag, this.topics, this.cast, this.tools);
  private readonly stage = h('div', { class: 'stage' }, this.scene, this.hud, this.catcher);
  private readonly fade = h('div', { class: 'blende', 'aria-hidden': 'true' });
  private readonly overlay = h('div', { class: 'overlay', hidden: true });
  private readonly toast = h('p', { class: 'toast', role: 'status' });

  constructor(private readonly root: HTMLElement) {}

  // ---------------------------------------------------------------- Aufbau
  async boot(): Promise<void> {
    this.layer.append(this.spots);
    this.scene.append(this.bubble);
    this.root.append(this.stage, this.fade, this.overlay, this.toast);
    // Never autoplay; resume only from a real pointer/keyboard gesture.
    for (const event of ['pointerup', 'touchend', 'click', 'keydown']) document.addEventListener(event, (e) => { if (e.isTrusted) this.sound.unlock(); }, { capture: true, passive: true });
    document.addEventListener('visibilitychange', () => this.sound.visibility(document.hidden));
    this.view.onStep = () => this.sound.step();
    this.applyOptions();
    this.title();
    for (const [id, name] of VERBS) this.verbs.append(h('button', { type: 'button', 'data-verb': id, onclick: () => this.pickVerb(id) }, name));
    const tool = (id: string, name: string, run: () => void) => this.tools.append(h('button', { type: 'button', 'data-tool': id, onclick: run }, name));
    tool('notizbuch', 'Journal', () => this.journal());
    tool('wege', 'Map', () => this.map());
    tool('zeigen', 'Show hotspots', () => this.reveal());
    tool('menue', 'Menu', () => this.menu());

    this.catcher.addEventListener('click', () => this.advance?.(false));
    gestures(this.scene, {
      pan: (dx) => this.view.pan((-dx * PLATE.w) / this.layer.clientWidth),
      hold: (x, y) => {
        const id = this.meant(x, y);
        this.cancel();
        if (id) void this.target(id, false, 'ansehen');
      },
      tap: (x, y) => {
        const id = this.meant(x, y);
        if (id) void this.target(id, false);
        else this.floor(x, y);
      },
    });
    gestures(this.bag, {
      hold: (x, y) => {
        const id = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-item]')?.dataset.item;
        if (id) this.inspect(id);
      },
    });
    // Der Finger trifft ungenau: Gemeint ist das kleine Ding daneben, nicht die Wand dahinter.
    this.scene.addEventListener('click', (e) => {
      if (!byFinger() || e.detail === 0) return;
      const id = this.meant(e.clientX, e.clientY);
      if (!id) return;
      e.stopPropagation();
      void this.target(id, e.detail >= 2);
    }, true);
    this.scene.addEventListener('click', (e) => this.floor(e.clientX, e.clientY));
    this.scene.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('keydown', (e) => this.key(e));
    window.addEventListener('resize', () => this.layout());
    window.visualViewport?.addEventListener('resize', () => this.layout());
    // Die Seite selbst rollt nie. Schiebt iOS sie trotzdem, läge jede Tippfläche neben ihrem Bild.
    const home = () => { if (window.scrollX || window.scrollY) window.scrollTo(0, 0); };
    for (const [on, what] of [[window, 'scroll'], [window, 'resize'], [window, 'pageshow'], [window, 'focusout'], [window.visualViewport, 'resize'], [window.visualViewport, 'scroll']] as const) on?.addEventListener(what, home);
    home();
    // Die Leiste wächst mit Inventar und Figuren. Die Szene bekommt immer genau den Rest.
    new ResizeObserver(() => this.root.dataset.bereit && this.layout()).observe(this.hud);

    await this.view.boot(this.canvas);
    this.view.use(this.chapter.stage);
    this.view.calm = this.options.calm;
    this.view.onView = (v) => this.align(v);
    this.layout();
    this.root.dataset.bereit = 'ja';
  }

  private applyOptions(): void {
    this.root.classList.toggle('gross', this.options.text === 'gross');
    this.root.classList.toggle('ruhig', this.options.calm);
    this.root.classList.toggle('marken', this.options.marks);
    this.view.calm = this.options.calm;
    this.sound.level(this.options.sound);
    saveOptions(this.options);
    if (this.root.dataset.bereit) this.layout();
  }

  /** Szene so groß wie möglich: volle Breite, höchstens 15 % der Höhe über die Kamera. Auf dem Telefon hochkant schwenkt sie seitlich. */
  private layout(): void {
    const w = this.root.clientWidth;
    const hh = this.root.clientHeight;
    const side = hh < 480 && w > hh * 1.45;
    const em = parseFloat(getComputedStyle(this.root).fontSize);
    this.stage.className = `stage ${side ? 'seitlich' : w < 620 ? 'schmal' : w < 77 * em ? 'mittel' : ''}`;
    // CSS gives the HUD its own grid track immediately on resize, including
    // safe-area insets and text metrics. The camera must use that geometry.
    const hud = side ? 0 : Math.max(this.hud.offsetHeight, 96);
    const roomW = Math.max(1, side ? w - this.hud.offsetWidth : w);
    const roomH = Math.max(1, hh - hud);
    const f = frame(roomW, roomH, !side && w < 620);
    const sw = Math.min(roomW, roomH * f.aspect);
    this.scene.style.width = `${Math.floor(sw)}px`;
    this.scene.style.height = `${Math.floor(sw / f.aspect)}px`;
    this.stage.style.setProperty('--breite', `${Math.floor(sw)}px`);
    this.view.resize(f);
    const dpr = window.devicePixelRatio || 1;
    this.canvas.classList.toggle('pixel', (sw * dpr) / f.width >= 1);
    if (this.speaker !== null) this.placeBubble();
  }

  /** Klickflächen und Text folgen der Kamera. */
  private align(v: View): void {
    const k = this.scene.clientWidth / v.width;
    this.layer.style.width = `${PLATE.w * k}px`;
    this.layer.style.height = `${PLATE.h * k}px`;
    this.layer.style.transform = `translate(${-v.left * k}px, ${-v.top * k}px)`;
    this.scene.classList.toggle('mehr-links', v.left > 4);
    this.scene.classList.toggle('mehr-rechts', v.left + v.width < PLATE.w - 4);
    for (const c of CHARS) {
      const el = this.spots.querySelector<HTMLElement>(`[data-ziel="${c}"]`);
      const b = this.view.box(c);
      if (el && b) box(el, [b.x, b.y, b.w, b.h]);
    }
    this.left = v.left * k;
    this.top = v.top * k;
    if (this.speaker !== null) this.placeBubble();
  }

  // ---------------------------------------------------------------- Spielstart und Speichern
  /** Der Spielstand nennt sein Kapitel selbst. */
  private load(slot: string): Saved | null {
    const text = read(slot);
    for (const chapter of CHAPTERS) {
      const state = parse(chapter.content, text);
      if (state) return { chapter, state, casebook: readCasebook(text ?? '', CHAPTERS, chapter, state) };
    }
    return null;
  }

  private title(): void {
    this.sound.stopFinale();
    this.sound.room('hafenplatz', true);
    this.state = null;
    this.stage.inert = true;
    const saved = this.load(AUTO);
    const first = CHAPTERS[0]!;
    this.show(h('section', { class: 'titel front-title', 'aria-label': 'Title' },
      // Always return to the opening harbour. A saved chapter must not spoil its later location.
      h('div', { class: 'titelbild', 'aria-hidden': 'true', style: `background-image:url(${art(`rooms/${first.cover}.webp`)})` }),
      h('div', { class: 'title-vignette', 'aria-hidden': 'true' }),
      h('div', { class: 'title-rain', 'aria-hidden': 'true' }),
      h('div', { class: 'title-content' },
        h('p', { class: 'title-dateline' }, 'Harbour Square · 23:47', h('small', {}, first.date)),
        h('h1', {}, 'Nebelhafen'),
        h('p', { class: 'unter' }, 'Tomorrow is cancelled.'),
        h('p', { class: 'title-hook' }, "The clocks are still running. The town notice says there won't be a Friday."),
        h('nav', { class: 'start', 'aria-label': 'Start menu' },
          saved && h('button', { type: 'button', class: 'haupt', 'data-start': 'weiter', onclick: () => void this.begin(resume(saved.state), saved.chapter, saved.casebook) }, 'Continue', h('small', {}, `Chapter ${saved.chapter.nr}: ${saved.chapter.title}`)),
          h('button', { type: 'button', class: saved ? '' : 'haupt', 'data-start': 'standard', onclick: () => this.fresh(first, 'standard') }, 'New game', h('small', {}, 'Standard')),
          h('button', { type: 'button', 'data-start': 'entspannt', onclick: () => this.fresh(first, 'entspannt') }, 'New game', h('small', {}, 'Relaxed: shorter puzzles')),
          CHAPTERS.length > 1 && h('button', { type: 'button', 'data-start': 'kapitel', onclick: () => this.chapters() }, 'Chapters', h('small', {}, `${CHAPTERS.length} playable`)))),
      h('p', { class: 'title-edition' }, 'An adventure in ten chapters')), 'voll');
  }

  /** Beginnt ein Kapitel von vorn. Fragt nach, wenn dabei ein Stand verloren geht. */
  private fresh(c: Chapter, mode: Mode, preview = false): void {
    const go = () => void this.begin(new Engine(c.content).newGame(mode), c, newCasebook(preview ? 'preview' : 'campaign'));
    if (this.load(AUTO)) this.confirm('Start a new game?', 'The autosave will be overwritten. Your own save slots stay as they are.', 'Start over', go, () => this.title());
    else go();
  }

  private chapters(): void {
    this.show(h('section', { class: 'blatt kapitelwahl', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Chapters' },
      h('header', {}, h('h2', {}, 'Chapters'), h('p', { class: 'klein' }, 'Chapter preview. Contains story spoilers. For the connected story, choose New game.'),
        h('button', { type: 'button', class: 'zu', 'data-nein': '', onclick: () => this.title() }, 'Back')),
      h('ol', {}, ...CHAPTERS.map((c) => h('li', { 'data-kapitel': c.nr },
        h('img', { src: art(`rooms/${c.cover}.webp`), alt: '' }),
        h('div', { class: 'chapter-entry' }, h('small', {}, `Chapter ${String(c.nr).padStart(2, '0')}`), h('b', {}, c.title), h('small', {}, c.date)),
        h('div', { class: 'reihe' }, ...(['standard', 'entspannt'] as const).map((m) =>
          h('button', { type: 'button', 'data-modus': m, onclick: () => this.fresh(c, m, true) }, m === 'standard' ? 'Standard' : 'Relaxed'))))))), 'voll');
  }

  private async begin(o: Outcome, chapter: Chapter = this.chapter, book: Casebook = this.casebook): Promise<void> {
    if (this.starting) return;
    this.sound.stopFinale();
    this.starting = true;
    while (this.root.dataset.bereit !== 'ja') await wait(30);
    this.starting = false;
    this.said = [];
    this.npc = null;
    // Erst leeren, dann wechseln: Die Leiste kennt nur Räume des laufenden Kapitels.
    this.state = null;
    this.casebook = book;
    this.cancel();
    this.close(true);
    if (chapter !== this.chapter) {
      this.chapter = chapter;
      this.engine = new Engine(chapter.content);
    }
    this.view.use(chapter.stage);
    this.root.dataset.kapitel = String(chapter.nr);
    this.options.mode = o.state.mode;
    saveOptions(this.options);
    this.busy = true;
    this.state = o.state;
    await this.enter(false);
    this.busy = false;
    this.save();
    // Übrige Räume laden, während der erste Text läuft.
    void this.view.preload(this.chapter.content.rooms.map((r) => r.plate));
    await this.after(o);
    if (o.state.flags[this.chapter.content.end]) this.epilogue();
    else if (o.beats.length && byFinger()) this.notice('Swipe to look around. Long press to look at something.', true);
  }

  private save(slot: string = AUTO): boolean {
    if (!this.state) return false;
    this.casebook = recordChapter(this.casebook, this.chapter, this.state);
    const ok = write(slot, JSON.stringify({ ...JSON.parse(serialize(this.chapter.content, this.state)), casebook: this.casebook }));
    if (!ok && (!this.warned || slot !== AUTO)) this.notice('Saving is blocked in this browser.');
    this.warned ||= !ok;
    return ok;
  }

  // ---------------------------------------------------------------- Bild
  private async enter(fade = true): Promise<void> {
    const s = this.state!;
    if (fade && !this.options.calm) {
      this.fade.classList.add('zu');
      await wait(200);
    }
    const room = this.engine.here(s);
    this.sound.room(room.id, room.outdoor, this.chapter.nr === 10 && !!s.flags[this.chapter.content.end]);
    await this.view.show(room, s);
    this.scene.setAttribute('aria-label', `Scene: ${room.name}`);
    this.scene.dataset.raum = room.id;
    this.refresh();
    this.fade.classList.remove('zu');
  }

  private refresh(): void {
    const s = this.state;
    if (!s) return;
    this.view.sync(s);
    this.drawSpots(s);
    this.drawHud(s);
  }

  private drawSpots(s: GameState): void {
    const active = document.activeElement?.getAttribute('data-ziel');
    const list: HTMLElement[] = [];
    const make = (id: string, name: string, kind: string, z: number) => {
      const el = h('button', { type: 'button', class: `spot ${kind}`, 'data-ziel': id, 'aria-label': name, 'data-z': String(z), style: `z-index:${z}` }, h('span', {}, name));
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        void this.target(id, e.detail >= 2);
      });
      el.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (byFinger()) return; // übernimmt das Halten
        this.cancel();
        void this.target(id, false, 'ansehen');
      });
      const on = () => { this.hover = id; this.drawSentence(); };
      const off = () => { if (this.hover === id) this.hover = null; this.drawSentence(); };
      el.addEventListener('pointerenter', (e) => e.pointerType !== 'touch' && on());
      el.addEventListener('pointerleave', off);
      el.addEventListener('focus', () => {
        on();
        // Mit der Tastatur angesteuerte Ziele kommen ins Bild.
        if (el.matches(':focus-visible')) this.view.bring((el.offsetLeft + el.offsetWidth / 2) / this.layer.clientWidth);
      });
      el.addEventListener('blur', off);
      return el;
    };
    for (const x of this.engine.hotspots(s)) {
      const el = make(x.id, x.name, x.kind ?? 'ding', (x.rect[2] * x.rect[3] < 0.024 ? 10 : 1) + (x.z ?? 0));
      box(el, x.rect);
      list.push(el);
    }
    // Wer herumsteht, verdeckt nie ein kleineres Ziel dahinter.
    for (const c of this.engine.company(s)) list.push(make(c, NAMES[c], 'figur', 6));
    this.spots.replaceChildren(...list);
    this.stack();
    if (this.hover && !list.some((e) => e.dataset.ziel === this.hover)) this.hover = null;
    if (active) list.find((e) => e.dataset.ziel === active)?.focus({ preventScroll: true });
  }

  /**
   * Was liegt unter dem Finger oben? Sonst das kleinere Ding hinter einer Figur, bei „Give“ und „Talk“ aber die Figur.
   * Mit einem Gegenstand in der Hand gewinnt ein Ding nur, wenn der Gegenstand dort etwas bewirkt.
   */
  private stack(): void {
    const { rules, reactions } = this.engine.content;
    const fits = (id: string) => [...rules, ...reactions].some((r) => r.item === this.item && r.on === id);
    for (const el of this.spots.children as HTMLCollectionOf<HTMLElement>) {
      const human = el.classList.contains('figur') || el.classList.contains('person');
      const wanted = this.item && this.verb !== 'geben' ? (human ? 20 : fits(el.dataset.ziel!) ? 25 : 0) : human && (this.verb === 'geben' || this.verb === 'reden') ? 20 : 0;
      el.style.zIndex = String(Number(el.dataset.z) + wanted);
    }
  }

  private drawHud(s: GameState): void {
    this.stack();
    for (const b of this.verbs.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.verb === this.verb));
    const inv = s.inv[s.active];
    this.bag.replaceChildren(
      ...inv.map((id) => {
        const name = this.engine.nameOf(s, id);
        const b = h('button', { type: 'button', class: 'fach', 'data-item': id, 'aria-label': name, 'aria-pressed': String(this.item === id), onclick: () => void this.useItem(id) }, h('img', { src: art(`items/${id}.png`), alt: '', draggable: 'false' }));
        b.addEventListener('contextmenu', (e) => { e.preventDefault(); if (!byFinger()) this.inspect(id); });
        const on = () => { this.hover = id; this.drawSentence(); };
        const off = () => { if (this.hover === id) this.hover = null; this.drawSentence(); };
        b.addEventListener('pointerenter', (e) => e.pointerType !== 'touch' && on());
        b.addEventListener('pointerleave', off);
        b.addEventListener('focus', on);
        b.addEventListener('blur', off);
        return b;
      }),
      ...Array.from({ length: Math.max(0, 6 - inv.length) }, () => h('span', { class: 'fach leer', 'aria-hidden': 'true' })));
    this.cast.replaceChildren(...s.unlocked.map((c) => {
      const place = this.engine.room(s.pos[c].room).name;
      return h('button', { type: 'button', class: 'figur', 'data-figur': c, 'aria-pressed': String(c === s.active), 'aria-label': `${NAMES[c]}, ${place}`, onclick: () => void this.portrait(c) },
        h('img', { src: art(`cast/${c}-kopf.png`), alt: '', draggable: 'false' }), h('b', {}, NAMES[c]), h('small', {}, place));
    }));
    this.drawTopics(s);
    this.drawSentence();
  }

  private drawSentence(): void {
    const s = this.state;
    if (!s) return;
    const name = (id: string) => this.engine.nameOf(s, id);
    const spot = this.hover ? this.engine.hotspots(s).find((x) => x.id === this.hover) : undefined;
    const closing = !!spot?.openFlag && !!s.flags[spot.openFlag];
    const label = (v: VerbId) => (v === 'oeffnen' && closing ? 'Close' : VERBS.find((x) => x[0] === v)![1]);
    const open = this.verbs.querySelector('[data-verb="oeffnen"]');
    if (open) open.textContent = label('oeffnen');

    let text = '';
    if (this.npc) text = `Talking to ${name(this.npc)}`;
    else if (this.item) {
      const rest = this.hover && this.hover !== this.item ? ` ${name(this.hover)}` : ' …';
      text = `${label(this.verb ?? 'benutzen')}: ${name(this.item)} ${this.verb === 'geben' ? 'to' : 'with'}${rest}`;
    } else if (this.verb) text = `${label(this.verb)}: ${this.hover ? name(this.hover) : '…'}`;
    else if (this.hover) text = this.engine.items.has(this.hover) ? name(this.hover) : spot?.kind === 'ausgang' ? name(this.hover) : `${label(this.engine.defaultVerb(s, this.hover))}: ${name(this.hover)}`;
    this.sentence.textContent = text || this.engine.here(s).name;
    this.sentence.classList.toggle('aktiv', !!text);
  }

  private drawTopics(s: GameState): void {
    const talking = !!this.npc && !this.busy;
    this.topics.hidden = !talking;
    this.hud.classList.toggle('spricht', talking);
    if (!talking) return;
    this.topics.replaceChildren(
      ...this.engine.topics(s, this.npc!).map((t) =>
        h('button', { type: 'button', class: t.heard ? 'gehoert' : '', 'data-thema': t.id, onclick: () => void this.run({ t: 'topic', npc: this.npc!, topic: t.id }) }, t.text, t.heard && h('small', {}, 'heard'))),
      h('button', { type: 'button', class: 'ende', 'data-thema': 'ende', onclick: () => this.endTalk() }, 'See you later.'));
  }

  // ---------------------------------------------------------------- Eingabe
  private pickVerb(v: VerbId): void {
    if (this.busy) return;
    const item = v === 'benutzen' || v === 'geben' ? this.item : null;
    this.verb = this.verb === v && !this.item ? null : v;
    this.item = item;
    this.refreshHud();
  }

  private refreshHud(): void {
    if (this.state) this.drawHud(this.state);
  }

  private cancel(): void {
    this.verb = null;
    this.item = null;
    this.refreshHud();
  }

  private endTalk(): void {
    this.npc = null;
    this.refreshHud();
  }

  private inspect(id: string): void {
    this.cancel();
    void this.run({ t: 'verb', verb: 'ansehen', on: id });
  }

  /** Ziel unter oder dicht neben dem Finger. */
  private meant(x: number, y: number): string | null {
    const list = ([...this.spots.children] as HTMLElement[]).sort((a, b) => Number(a.style.zIndex) - Number(b.style.zIndex));
    return pickTarget(list.map((el): Target => {
      const { left, top, width, height } = el.getBoundingClientRect();
      return { id: el.dataset.ziel!, left, top, width, height };
    }), x, y, SLACK);
  }

  private async useItem(id: string): Promise<void> {
    if (this.busy) return;
    if (this.item && this.item !== id && this.verb !== 'geben') {
      const item = this.item;
      this.cancel();
      return this.run({ t: 'verb', verb: 'benutzen', on: id, item });
    }
    if (this.item === id) return this.cancel();
    if (this.verb === 'ansehen' || this.verb === 'oeffnen') {
      const verb = this.verb;
      this.cancel();
      return this.run({ t: 'verb', verb, on: id });
    }
    this.verb = this.verb === 'geben' ? 'geben' : 'benutzen';
    this.item = id;
    this.refreshHud();
  }

  private async portrait(c: CharId): Promise<void> {
    const s = this.state;
    if (!s || this.busy) return;
    if (this.item && this.verb === 'geben' && c !== s.active) return this.target(c, false);
    if (c === s.active) return;
    this.cancel();
    this.npc = null;
    this.keepPlace();
    await this.run({ t: 'switch', who: c });
  }

  private floor(x: number, y: number): void {
    const s = this.state;
    if (!s || this.busy) return;
    this.tapped = [s.pos[s.active].room, ''];
    if (this.npc) return this.endTalk();
    if (this.verb || this.item) return this.cancel();
    const r = this.layer.getBoundingClientRect();
    void this.view.walk(s.active, [(x - r.left) / r.width, (y - r.top) / r.height]).then(() => this.keepPlace(true));
  }

  private async target(id: string, fast: boolean, force?: VerbId): Promise<void> {
    const s = this.state;
    if (!s || this.busy) return;
    const [raum, ziel] = this.tapped;
    const hier = s.pos[s.active].room;
    // Der erste Klick hat schon durch die Tür geführt. Der zweite galt ihr, nicht dem, was jetzt dort liegt.
    if (fast && raum !== hier) return;
    fast &&= ziel === id;
    this.tapped = [hier, id];
    if (this.npc) this.endTalk();
    const item = this.item ?? undefined;
    const verb = force ?? this.verb ?? this.engine.defaultVerb(s, id);
    if (verb === 'geben' && !item) return this.notice('Pick an item from the inventory first.');
    const spot = this.engine.hotspots(s).find((x) => x.id === id);
    const order = ++this.order;
    // Ohne Mauszeiger zeigt die Satzzeile, was gleich passiert.
    const touched = byFinger();
    if (touched) {
      this.hover = id;
      this.drawSentence();
    }
    const there = await this.approach(s.active, id, spot, fast);
    if (touched && this.hover === id) this.hover = null;
    if (!there || order !== this.order || this.busy) return touched ? this.drawSentence() : undefined;
    this.cancel();
    await this.run({ t: 'verb', verb, on: id, ...(item ? { item } : {}) });
  }

  private async approach(me: CharId, id: string, spot: Hotspot | undefined, fast: boolean): Promise<boolean> {
    if (fast && spot?.exit) return this.view.stop(), true;
    if (spot) {
      const ok = await this.view.walk(me, spot.at);
      if (ok) this.view.face(me, spot.rect[0] + spot.rect[2] / 2);
      return ok;
    }
    const other = this.view.place(id as CharId);
    if (!other) return true;
    const mine = this.view.place(me);
    const side = mine && mine.x > other.x ? 0.075 : -0.075;
    const ok = await this.view.walk(me, [Math.max(0.03, Math.min(0.97, other.x + side)), other.y]);
    this.view.face(me, other.x);
    this.view.face(id as CharId, this.view.place(me)?.x ?? 0);
    return ok;
  }

  /** Übernimmt die sichtbare Position in den Spielstand. */
  private keepPlace(save = false): void {
    const s = this.state;
    const p = s && this.view.place(s.active);
    if (!s || !p || this.busy) return;
    this.state = { ...s, pos: { ...s.pos, [s.active]: { ...s.pos[s.active], x: p.x, y: p.y } } };
    if (save) this.save();
  }

  private key(e: KeyboardEvent): void {
    if (e.key === 'Escape') {
      if (!this.overlay.hidden) {
        if (this.overlay.dataset.art !== 'voll') return this.close();
        return this.overlay.querySelector<HTMLElement>('[data-nein]')?.click();
      }
      if (this.advance) return this.advance(true);
      if (this.npc) return this.endTalk();
      return this.cancel();
    }
    if (this.advance && (e.key === ' ' || e.key === 'Enter')) {
      e.preventDefault();
      if (!e.repeat) this.advance(false);
    }
  }

  // ---------------------------------------------------------------- Ablauf
  private async run(a: Action): Promise<void> {
    if (!this.state || this.busy) return;
    this.view.stop();
    this.keepPlace();
    const before = this.state;
    const o = this.engine.dispatch(before, a);
    if (a.t === 'verb' && o.applied.length) {
      const changedRoom = before.pos[before.active].room !== o.state.pos[o.state.active].room;
      const itemCount = (s: GameState) => CHARS.reduce((n, c) => n + s.inv[c].length, 0);
      const name = this.engine.nameOf(before, a.on);
      if (changedRoom) this.sound.cue('door');
      else if (itemCount(o.state) > itemCount(before)) this.sound.cue('pick');
      else if (itemCount(o.state) < itemCount(before)) this.sound.cue('place');
      else if (a.verb === 'oeffnen') this.sound.cue('door', .48);
      else if (a.verb === 'benutzen' && /radio|receiver|transmitter|recorder|cassette|telephon|switchboard/i.test(name)) this.sound.cue('radio-signal');
      else if (a.verb === 'benutzen' && o.panel) this.sound.cue('switch', .7);
    }
    await this.apply(o);
  }

  private async apply(o: Outcome): Promise<void> {
    const before = this.state!;
    this.state = o.state;
    this.save();
    const moved = before.active !== o.state.active || CHARS.some((c) => before.pos[c].room !== o.state.pos[c].room);
    const newRoom = before.pos[before.active].room !== o.state.pos[o.state.active].room;
    this.npc = o.dialogue ?? null;
    this.busy = true;
    if (newRoom) await this.enter();
    else if (moved) this.refresh();
    this.busy = false;
    await this.after(o, this.chapter.nr === 10 && o.ended && !before.flags[this.chapter.content.end]);
    if (o.ended && !before.flags[this.chapter.content.end]) this.epilogue();
  }

  private async after(o: Outcome, finale = false): Promise<void> {
    this.busy = true;
    this.refresh();
    if (o.doc) await this.doc(o.doc);
    await this.play(o.beats, finale);
    this.busy = false;
    this.refresh();
    if (o.panel) this.panel(o.panel);
  }

  private async play(beats: Beat[], finale = false): Promise<void> {
    const signalBeat = finale ? beats.findIndex((b) => /bell|get[s]? its signal|lighthouse|kitchen radio/i.test(b.text)) : -1;
    let sounded = false;
    const signal = () => { if (finale && !sounded) { sounded = true; this.sound.finalSignal(); } };
    if (!beats.length) { signal(); return; }
    this.said = [...this.said, ...beats].slice(-14);
    this.catcher.hidden = false;
    let all = false;
    for (const [i, b] of beats.entries()) {
      if (all) break;
      if (i === (signalBeat < 0 ? Math.min(1, beats.length - 1) : signalBeat)) signal();
      this.speak(b);
      all = await new Promise<boolean>((next) => {
        const time = this.options.flow ? setTimeout(() => done(false), 1500 + b.text.length * 58) : 0;
        const done = (skip: boolean) => {
          clearTimeout(time);
          this.advance = null;
          next(skip);
        };
        this.advance = done;
      });
    }
    signal(); // If captions were skipped, the resolved case still rings in Friday.
    this.advance = null;
    this.catcher.hidden = true;
    this.speaker = null;
    this.view.light(null);
    this.bubble.className = 'bubble';
    this.bubble.replaceChildren();
  }

  private speak(b: Beat): void {
    const name = this.chapter.content.actors.find((a) => a.id === b.who)?.name;
    this.bubble.replaceChildren(...(name ? [h('b', {}, name)] : []), h('span', {}, b.text));
    this.bubble.className = `bubble an ${b.who === '' ? 'erzaehlt' : ''}`;
    this.speaker = b.who;
    this.view.light(this.head(b.who)?.x ?? null);
    this.placeBubble();
  }

  /** Über dem Kopf, immer ganz im Bild. Läuft mit, solange die Kamera nachzieht. */
  private placeBubble(): void {
    const head = this.head(this.speaker ?? '');
    const { clientWidth: w, clientHeight: hh } = this.scene;
    const { offsetWidth: bw, offsetHeight: bh } = this.bubble;
    const x = Math.max(bw / 2 + 12, Math.min(w - bw / 2 - 12, head ? head.x * this.layer.clientWidth - this.left : w / 2));
    const y = head ? head.y * this.layer.clientHeight - this.top - bh - 14 : hh - bh - 26;
    this.bubble.style.left = `${x}px`;
    this.bubble.style.top = `${Math.max(12, Math.min(hh - bh - 12, y))}px`;
  }

  private head(who: string): { x: number; y: number } | null {
    if (!who || !this.state) return null;
    const b = CHARS.includes(who as CharId) ? this.view.box(who as CharId) : null;
    if (b) return { x: b.x + b.w / 2, y: b.y };
    const spots = this.engine.hotspots(this.state);
    const spot = spots.find((x) => x.id === who) ?? spots.find((x) => x.id === this.chapter.voices?.[who]);
    return spot ? { x: spot.rect[0] + spot.rect[2] / 2, y: spot.rect[1] } : null;
  }

  // ---------------------------------------------------------------- Überlagerungen
  private show(content: HTMLElement, kind: 'voll' | 'blatt' = 'blatt'): void {
    if (this.overlay.hidden) this.focusBack = document.activeElement as HTMLElement | null;
    // Wer etwas aufschlägt, bleibt stehen. Sonst liefe die Handlung verdeckt weiter.
    this.order++;
    this.view.stop();
    this.overlay.replaceChildren(content);
    this.overlay.dataset.art = kind;
    this.overlay.hidden = false;
    this.overlay.scrollTop = 0;
    this.stage.inert = true;
    (content.querySelector<HTMLElement>('[data-fokus]') ?? content.querySelector<HTMLElement>('button, [tabindex]'))?.focus({ preventScroll: true });
  }

  private onClose: (() => void) | null = null;
  private close(silent = false): void {
    this.panelSerial++;
    this.overlay.hidden = true;
    this.overlay.replaceChildren();
    this.stage.inert = false;
    const cb = this.onClose;
    this.onClose = null;
    if (!silent) this.refocus();
    cb?.();
  }

  /** Zurück zum Ausgangspunkt, auch wenn das Ziel inzwischen neu gezeichnet wurde. */
  private refocus(): void {
    const el = this.focusBack;
    const id = el?.dataset.ziel;
    const now = el?.isConnected ? el : id ? this.spots.querySelector<HTMLElement>(`[data-ziel="${id}"]`) : null;
    now?.focus({ preventScroll: true });
  }

  private sheet(title: string, small: string, cls: string, ...body: (Node | string | false | null | undefined)[]): HTMLElement {
    const s = h('section', { class: `blatt ${cls}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
      h('header', {}, h('h2', {}, title), h('p', { class: 'klein' }, small), h('button', { type: 'button', class: 'zu', 'data-zu': '', 'aria-label': 'Close', onclick: () => this.close() }, 'Close')), ...body);
    return s;
  }

  private doc(id: string): Promise<void> {
    const d = this.chapter.docs[id]!;
    this.sound.cue('paper');
    this.casebook = recordDocument(this.casebook, this.chapter, id);
    this.save();
    return new Promise((done) => {
      this.onClose = done;
      this.show(h('section', { class: 'dokument', role: 'dialog', 'aria-modal': 'true', 'aria-label': d.title, onclick: () => this.close() },
        h('div', { class: `papier ${d.cls}`, html: d.html() }), h('button', { type: 'button', class: 'haupt', 'data-zu': '' }, 'Put away')));
    });
  }

  private panel(id: string): void {
    const p = this.engine.panels.get(id)!;
    const serial = ++this.panelSerial;
    const reply = h('p', { class: 'antwort', role: 'status' });
    const say = (text: string, who = '') => {
      if (serial !== this.panelSerial) return;
      reply.replaceChildren(...(who ? [h('b', {}, who)] : []), text);
      reply.classList.remove('neu');
      void reply.offsetWidth;
      reply.classList.add('neu');
      // Die Antwort klebt unten am Rand. Was gerade gedrückt wurde, soll sie nicht verdecken.
      const hidden = pressed?.isConnected ? pressed.getBoundingClientRect().bottom - reply.getBoundingClientRect().top : 0;
      if (hidden > 0) this.overlay.scrollBy(0, hidden + 8);
    };
    let pressed: Element | null = null;
    let solved = false;
    let undo: (() => boolean) | undefined;
    const body = this.chapter.views[id]!({
      panel: p,
      engine: this.engine,
      state: this.state!,
      say,
      registerUndo: (fn) => { undo = fn; },
      submit: (answer) => {
        if (serial !== this.panelSerial) return false;
        if (solved) return true;
        const o = this.engine.dispatch(this.state!, { t: 'panel', panel: id, answer });
        if (o.panel) {
          this.state = o.state;
          const b = o.beats[0];
          if (b) say(b.text, this.chapter.content.actors.find((a) => a.id === b.who)?.name);
          return false;
        }
        // Gelöst: kurz stehen lassen, damit die Lösung sichtbar ist. Gespeichert wird sofort.
        solved = true;
        const before = this.state!;
        this.state = o.state;
        this.save();
        this.busy = true;
        this.overlay.classList.add('geloest');
        void wait(this.options.calm ? 150 : 700).then(() => {
          this.overlay.classList.remove('geloest');
          this.close(true);
          this.state = before;
          void this.apply(o).then(() => this.refocus());
        });
        return true;
      },
    });
    const controls = h('div', { class: 'puzzle-recovery', role: 'group', 'aria-label': 'Puzzle tools' },
      undo ? h('button', { type: 'button', 'data-puzzle-undo': '', onclick: () => {
        if (solved || serial !== this.panelSerial) return;
        say(undo!() ? 'Last move undone.' : 'Nothing to undo yet.');
      } }, '↶ Undo') : null,
      h('button', { type: 'button', 'data-puzzle-reset': '', onclick: () => {
        if (solved || serial !== this.panelSerial) return;
        this.panel(id);
      } }, '⟳ Reset puzzle'),
      h('span', { class: 'klein' }, 'Only this puzzle resets. Your evidence and chapter progress stay saved.'));
    this.show(this.sheet(p.title, p.intro, 'raetsel', body, reply, controls));
    const sheet = this.overlay.querySelector<HTMLElement>('.raetsel')!;
    sheet.dataset.panel = id;
    // Safari gibt angetippten Knöpfen keinen Fokus, deshalb selbst merken.
    sheet.addEventListener('click', (e) => { pressed = (e.target as Element).closest('button'); }, true);
  }

  private journal(): void {
    const s = this.state;
    if (!s || this.busy) return;
    const goals = journalObjectives(this.chapter.nr, this.chapter.content.goals.filter((g) => this.engine.holds(s, g.if) && !s.flags[g.until]).map((g) => g.id));
    const facts = this.chapter.content.insights.filter((i) => s.flags[i.flag]).reverse();
    const hints = this.engine.openHints(s);
    const hintList = h('div', { class: 'hinweise' });
    const drawHints = () => {
      const now = this.state!;
      hintList.replaceChildren(...hints.map((x) => {
        const n = now.hints[x.id] ?? 0;
        return h('div', { class: 'hinweis', 'data-hinweis': x.id }, h('h4', {}, x.question), n > 0 && h('ol', {}, ...x.stages.slice(0, n).map((t) => h('li', {}, t))),
          n < 3 && h('button', { type: 'button', onclick: () => { this.state = this.engine.dispatch(this.state!, { t: 'hint', hint: x.id }).state; this.save(); drawHints(); } }, n === 0 ? 'Small hint' : n === 1 ? 'Clearer hint' : 'Show solution'));
      }));
    };
    drawHints();
    const entries = archive(this.casebook, CHAPTERS, this.chapter);
    const archiveView = entries.length ? h('section', { class: 'case-archive' }, h('h3', {}, 'Casebook: evidence so far'),
      ...entries.map((entry) => h('details', { 'data-case-chapter': entry.chapter.nr },
        h('summary', {}, 'Chapter ' + entry.chapter.nr + ' · ' + entry.facts.length + ' notes · ' + entry.docs.length + ' documents'),
        h('ul', { class: 'fakten' }, ...entry.facts.map((f) => h('li', {}, f.text))),
        ...entry.docs.map((id) => {
          const doc = entry.chapter.docs[id]!;
          return h('details', { class: 'case-document', 'data-case-doc': id }, h('summary', {}, doc.title),
            h('div', { class: 'papier ' + doc.cls, html: doc.html() }));
        })))) : null;
    this.show(this.sheet('Journal', this.engine.here(s).name, 'notizbuch',
      h('div', { class: 'spalten' },
        h('section', {}, h('h3', {}, 'Still open'), h('ul', { class: 'ziele' }, ...(goals.length ? goals.map((goal) => h('li', {}, goal)) : [h('li', {}, "Everything's noted for today.")]))),
        h('section', {}, h('h3', {}, 'Established'), facts.length ? h('ul', { class: 'fakten' }, ...facts.map((f) => h('li', {}, f.text))) : h('p', { class: 'fein' }, 'Nothing yet that anyone would sign.')),
        h('section', {}, h('h3', {}, 'Hints'), hintList)),
      archiveView,
      this.said.length > 0 && h('details', {}, h('summary', {}, 'Last said'), h('ul', { class: 'gesagt' }, ...this.said.map((b) => h('li', {}, b.who ? h('b', {}, this.chapter.content.actors.find((a) => a.id === b.who)?.name ?? '') : null, b.text))))));
  }

  private map(): void {
    const s = this.state;
    if (!s || this.busy) return;
    this.show(this.sheet('Map', `${NAMES[s.active]} goes straight there.`, 'wege',
      h('div', { class: 'orte' }, ...this.chapter.content.rooms.map((r) => {
        const known = s.discovered.includes(r.id);
        const here = s.pos[s.active].room === r.id;
        const who = s.unlocked.filter((c) => s.pos[c].room === r.id).map((c) => NAMES[c]).join(', ');
        return h('button', { type: 'button', 'data-ort': r.id, disabled: !known || here, onclick: () => { this.close(true); this.endTalk(); void this.run({ t: 'travel', to: r.id }); } },
          known ? h('img', { src: art(`rooms/${r.plate}.webp`), alt: '' }) : h('span', { class: 'unbekannt', 'aria-hidden': 'true' }),
          h('b', {}, known ? r.name : 'Unknown'), h('small', {}, known ? (here ? 'You are here' : who || 'Visited') : 'Not discovered yet'));
      }))));
  }

  private reveal(): void {
    this.scene.classList.add('zeigt');
    setTimeout(() => this.scene.classList.remove('zeigt'), 2600);
  }

  private menu(): void {
    if (this.busy) return;
    const s = this.state!;
    const slots = SLOTS.map((id) => {
      const there = this.load(id);
      const at = there && there.chapter.content.rooms.find((r) => r.id === there.state.pos[there.state.active].room);
      const where = there ? `Chapter ${there.chapter.nr}: ${NAMES[there.state.active]}, ${at!.name}` : 'empty';
      return h('li', {}, h('span', {}, `Slot ${id}`, h('small', {}, where)),
        h('button', { type: 'button', 'data-speichern': id, onclick: () => {
          const go = () => { if (this.save(id)) this.notice(`Saved in slot ${id}.`); this.menu(); };
          if (there) this.confirm(`Overwrite slot ${id}?`, `It holds: ${where}.`, 'Overwrite', go, () => this.menu());
          else go();
        } }, 'Save'),
        h('button', { type: 'button', 'data-laden': id, disabled: !there, onclick: () => there && void this.begin(resume(there.state), there.chapter, there.casebook) }, 'Load'));
    });
    const set = (patch: Partial<Options>) => {
      Object.assign(this.options, patch);
      const label = document.activeElement?.textContent;
      this.applyOptions();
      this.menu();
      [...this.overlay.querySelectorAll('button')].find((b) => b.textContent === label)?.focus({ preventScroll: true });
    };
    const choice = <T extends string | boolean>(name: string, value: T, list: [T, string][], pick: (v: T) => void) =>
      h('div', { class: 'wahl', role: 'group', 'aria-label': name }, h('span', {}, name), h('div', {}, ...list.map(([v, t]) => h('button', { type: 'button', 'aria-pressed': String(v === value), onclick: () => pick(v) }, t))));
    this.show(this.sheet('Menu', 'Saved automatically after every step.', 'menue',
      h('div', { class: 'spalten zwei' },
        h('section', {}, h('h3', {}, 'Save slots'), h('ul', { class: 'plaetze' }, ...slots),
          h('div', { class: 'reihe' },
            h('button', { type: 'button', 'data-menue': 'titel', onclick: () => { this.close(true); this.title(); } }, 'To title'),
            h('button', { type: 'button', 'data-menue': 'neu', onclick: () => this.confirm('Restart this chapter?', 'The autosave will be lost.', 'Start over', () => void this.begin(this.engine.newGame(s.mode), this.chapter, restartChapter(this.casebook, CHAPTERS, this.chapter)), () => this.menu()) }, 'Start over'),
            h('button', { type: 'button', class: 'leise', 'data-menue': 'lizenzen', onclick: () => void this.licences() }, 'Licences'))),
        h('section', {}, h('h3', {}, 'Settings'),
          choice('Puzzles', s.mode, [['standard', 'Standard'], ['entspannt', 'Relaxed']], (v) => { this.state = this.engine.dispatch(this.state!, { t: 'mode', mode: v }).state; this.save(); set({ mode: v }); }),
          choice('Dialogue', this.options.flow, [[true, 'Runs on'], [false, 'On click']], (v) => set({ flow: v })),
          choice('Text size', this.options.text, [['normal', 'Normal'], ['gross', 'Large']], (v) => set({ text: v })),
          choice('Motion', this.options.calm, [[false, 'Full'], [true, 'Reduced']], (v) => set({ calm: v })),
          choice('Highlights', this.options.marks, [[false, 'Off'], [true, 'Always']], (v) => set({ marks: v })),
          choice('Sound', this.options.sound, [['normal', 'Normal'], ['quiet', 'Quiet'], ['off', 'Mute']], (v) => { set({ sound: v }); this.sound.unlock(); })))));
  }

  private async licences(): Promise<void> {
    const text = await fetch(`${import.meta.env.BASE_URL}lizenzen.txt`).then((r) => (r.ok ? r.text() : Promise.reject())).catch(() => 'The file lizenzen.txt could not be loaded.');
    this.show(this.sheet('Licences', 'Third-party components used in this game.', '', h('pre', { class: 'lizenz', tabindex: '0' }, text)));
  }

  private confirm(title: string, text: string, yes: string, go: () => void, back: () => void): void {
    this.show(h('section', { class: 'frage', role: 'alertdialog', 'aria-modal': 'true', 'aria-label': title }, h('h2', {}, title), h('p', {}, text),
      h('div', { class: 'reihe' }, h('button', { type: 'button', class: 'haupt', 'data-ja': '', onclick: go }, yes), h('button', { type: 'button', 'data-nein': '', 'data-fokus': '', onclick: back }, 'Cancel'))), 'voll');
  }

  private epilogue(): void {
    const { nr, end } = this.chapter;
    if (nr === 10) this.sound.room('hafenplatz', true, true);
    const next = CHAPTERS.find((c) => c.nr === nr + 1);
    const mode = this.state!.mode;
    this.show(h('section', { class: `titel epilog${end.bright ? ' hell' : ''}${nr === 10 ? ' finale' : ''}`, 'data-calm': nr === 10 && this.options.calm, 'aria-label': `End of chapter ${nr}` },
      h('div', { class: 'titelbild', 'aria-hidden': 'true', style: `background-image:url(${art(`rooms/${end.plate}.webp`)})` }),
      nr === 10 && h('div', { class: 'finale-night', 'aria-hidden': 'true', style: `background-image:url(${art('rooms/k5-hafenplatz.webp')})` }),
      nr === 10 && h('div', { class: 'finale-vignette', 'aria-hidden': 'true' }),
      nr === 10 && h('div', { class: 'finale-clock', 'aria-hidden': 'true' }, h('b', { class: 'finale-time' }, '08:00'), h('span', { class: 'finale-date' }, 'FRI 12', h('span', { class: 'date-old' }, 'THU 11'))),
      h('div', { class: 'raster', 'aria-hidden': 'true' }),
      h('p', { class: 'klein oben' }, `End of chapter ${nr}`),
      h('h1', {}, end.struck ? h('s', {}, end.headline) : end.headline),
      h('p', { class: 'unter' }, end.text),
      h('div', { class: 'start' },
        next && h('button', { type: 'button', class: 'haupt', 'data-start': 'naechstes', onclick: () => void this.begin(new Engine(next.content).newGame(mode), next) }, `Chapter ${next.nr}`, h('small', {}, next.title)),
        h('button', { type: 'button', class: next ? '' : 'haupt', 'data-start': 'titel', onclick: () => { this.close(true); this.title(); } }, 'To title'),
        h('button', { type: 'button', 'data-start': 'umsehen', onclick: () => this.close() }, 'Keep looking around'))), 'voll');
  }

  private notice(text: string, long = false): void {
    this.toast.textContent = text;
    this.toast.classList.toggle('lang', long);
    this.toast.classList.remove('an');
    void this.toast.offsetWidth;
    this.toast.classList.add('an');
  }
}

function box(el: HTMLElement, r: readonly [number, number, number, number]): void {
  el.style.left = `${r[0] * 100}%`;
  el.style.top = `${r[1] * 100}%`;
  el.style.width = `${r[2] * 100}%`;
  el.style.height = `${r[3] * 100}%`;
}
