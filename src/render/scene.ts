// Darstellung mit Phaser. Bekommt Zustand hinein, meldet nur Klicks und Sichtfenster zurück. Keine Spiellogik.
import Phaser from 'phaser';
import type { Stage } from '../chapters/types';
import cast from '../content/cast.gen.json';
import { findPath } from '../core/nav';
import { CHARS, type CharId, type GameState, type Point, type Room } from '../core/types';
import { PLATE, follow, reveal, within, type Frame } from '../core/view';

const art = (path: string) => `${import.meta.env.BASE_URL}art/${path}`;

interface Figure {
  sprite: Phaser.GameObjects.Sprite;
  shadow: Phaser.GameObjects.Image;
  x: number;
  y: number;
}
/** Ausschnitt in Plattenpixeln. */
export interface View {
  left: number;
  top: number;
  width: number;
  height: number;
}

export class SceneView {
  private game!: Phaser.Game;
  private scene!: Phaser.Scene;
  private room: Room | null = null;
  private figures = new Map<CharId, Figure>();
  private stage: Phaser.GameObjects.GameObject[] = [];
  private rain: Phaser.GameObjects.TileSprite[] = [];
  private glows: { img: Phaser.GameObjects.Image; seed: number }[] = [];
  private ring: Phaser.GameObjects.Graphics | null = null;
  private walkId = 0;
  private active: CharId = 'mara';
  private left = 0;
  private top = 0;
  private width = PLATE.w;
  private height = PLATE.h;
  /** Von Hand verschobenes Bild. Gilt, bis jemand läuft oder spricht. */
  private pinned: number | null = null;
  /** Stelle, die gerade zu sehen sein muss, etwa wer spricht. */
  private spotlight: number | null = null;
  private jump = true;
  private state: GameState | null = null;
  private def: Stage = { props: [], lights: {} };
  calm = false;
  onView: (v: View) => void = () => {};
  onStep: () => void = () => {};

  async boot(parent: HTMLElement): Promise<void> {
    await new Promise<void>((ready) => {
      const self = this;
      this.game = new Phaser.Game({
        type: Phaser.AUTO,
        parent,
        width: PLATE.w,
        height: PLATE.h,
        backgroundColor: '#0b1422',
        pixelArt: true,
        banner: false,
        // The separate Soundscape mixer handles audio after a user gesture.
        audio: { noAudio: true },
        input: { mouse: false, touch: false, keyboard: false, gamepad: false },
        scale: { mode: Phaser.Scale.NONE },
        scene: {
          preload(this: Phaser.Scene) {
            for (const c of CHARS) this.load.spritesheet(c, art(`cast/${c}.png`), { frameWidth: cast[c].frameWidth, frameHeight: cast[c].frameHeight });
          },
          create(this: Phaser.Scene) {
            self.scene = this;
            self.textures();
            for (const c of CHARS) {
              this.anims.create({ key: `${c}-idle`, frames: this.anims.generateFrameNumbers(c, { frames: cast[c].idle }), frameRate: 1.6, repeat: -1 });
              this.anims.create({ key: `${c}-walk`, frames: this.anims.generateFrameNumbers(c, { frames: cast[c].walk }), frameRate: 13, repeat: -1 });
            }
            ready();
          },
          update(this: Phaser.Scene, time: number, delta: number) {
            self.tick(time, delta);
          },
        },
      });
    });
  }

  private textures(): void {
    const glow = this.scene.textures.createCanvas('glow', 128, 128)!;
    const g = glow.getContext();
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, 'rgba(255,190,96,0.55)');
    r.addColorStop(0.4, 'rgba(244,150,60,0.18)');
    r.addColorStop(1, 'rgba(244,150,60,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
    glow.refresh();
    // Broad, soft occlusion fades into the painted floor; the centre anchors the shoes.
    const contact = this.scene.textures.createCanvas('contact-shadow', 128, 48)!;
    const c = contact.getContext();
    c.save();
    c.translate(64, 24);
    c.scale(1, 0.375);
    const shade = c.createRadialGradient(0, 0, 0, 0, 0, 64);
    shade.addColorStop(0, 'rgba(5,10,18,0.64)');
    shade.addColorStop(0.35, 'rgba(5,10,18,0.46)');
    shade.addColorStop(0.72, 'rgba(5,10,18,0.16)');
    shade.addColorStop(1, 'rgba(5,10,18,0)');
    c.fillStyle = shade;
    c.fillRect(-64, -64, 128, 128);
    c.restore();
    contact.refresh();
    for (const [key, n, len, alpha] of [['regen0', 46, 14, 0.3], ['regen1', 20, 26, 0.42]] as const) {
      const t = this.scene.textures.createCanvas(key, 512, 512)!;
      const c = t.getContext();
      c.fillStyle = `rgba(178,205,232,${alpha})`;
      for (let i = 0; i < n; i++) {
        const x = (i * 197) % 512;
        const y = (i * 311 + (i % 7) * 53) % 512;
        for (let k = 0; k < len; k += 2) c.fillRect(Math.round(x - k * 0.16), (y + k) % 512, 2, 2);
      }
      t.refresh();
    }
  }

  /** Gekürzt wird nur, was die Kamera nachführen kann. */
  resize(f: Frame): void {
    if (f.width === this.width && f.height === this.height && !this.jump) return;
    this.width = f.width;
    this.height = f.height;
    // A pin from the previous portrait frame must not scroll past the wider plate.
    if (this.pinned !== null) this.pinned = within(this.pinned, f.width);
    this.left = within(this.left, f.width);
    this.game.scale.resize(f.width, f.height);
    this.jump = true;
  }

  /** Verschiebt das Bild von Hand, in Plattenpixeln. */
  pan(dx: number): void {
    this.left = this.pinned = within(this.left + dx, this.width);
    // Keep the DOM hitboxes and camera in step with the finger, including when
    // the next animation frame is delayed on a slower phone.
    this.publishView();
  }
  /** Holt eine Stelle ins Bild und bleibt dort. */
  bring(x: number): void {
    this.pinned = reveal(this.left, this.width, x, this.width * 0.18);
  }
  /** Solange jemand spricht, ist er zu sehen. null gibt die Kamera frei. */
  light(x: number | null): void {
    this.spotlight = x;
    if (x !== null) this.pinned = null;
  }

  /** Requisiten, Lampen und Zeichen des laufenden Kapitels. */
  use(stage: Stage): void {
    this.def = stage;
  }

  /** Lädt Raumplatten und alle Requisiten des Kapitels nach. */
  async preload(rooms: string[]): Promise<void> {
    const want = [...rooms.map((r) => [`raum-${r}`, `rooms/${r}.webp`] as const), ...this.def.props.map((p) => [`ding-${p.key}`, `props/${p.key}.${p.svg ? 'svg' : 'png'}`] as const)];
    const missing = new Map(want.filter(([key]) => !this.scene.textures.exists(key)));
    if (!missing.size) return;
    await new Promise<void>((done) => {
      for (const [key, file] of missing) file.endsWith('.svg') ? this.scene.load.svg(key, art(file)) : this.scene.load.image(key, art(file));
      this.scene.load.once(Phaser.Loader.Events.COMPLETE, () => done());
      this.scene.load.start();
    });
  }

  async show(room: Room, state: GameState): Promise<void> {
    await this.preload([room.plate]);
    this.walkId++;
    this.pinned = null;
    for (const o of this.stage) o.destroy();
    this.stage = [];
    this.rain = [];
    this.glows = [];
    this.figures.clear();
    this.room = room;
    const s = this.scene;
    const keep = <T extends Phaser.GameObjects.GameObject>(o: T): T => (this.stage.push(o), o);

    keep(s.add.image(0, 0, `raum-${room.plate}`).setOrigin(0).setDepth(-10));
    for (const [x, y, r] of this.def.lights[room.id] ?? []) {
      const img = keep(s.add.image(x, y, 'glow').setScale(r / 64).setBlendMode(Phaser.BlendModes.ADD).setDepth(-5));
      this.glows.push({ img, seed: x * 0.013 + y });
    }
    if (room.outdoor) {
      this.rain = [0, 1].map((i) => keep(s.add.tileSprite(0, 0, PLATE.w, PLATE.h, `regen${i}`).setOrigin(0).setDepth(5000 + i).setTileScale(i ? 2 : 1.3)));
    }
    this.ring = keep(s.add.graphics().setDepth(4000));
    this.jump = true;
    this.sync(state);
  }

  /** Gleicht Figuren und Requisiten mit dem Zustand ab. */
  sync(state: GameState): void {
    const room = this.room;
    if (!room) return;
    this.state = state;
    if (this.active !== state.active) this.pinned = null;
    this.active = state.active;
    for (const p of this.def.props.filter((x) => x.room === room.id)) {
      // Dieselbe Requisite darf mehrfach im Raum stehen.
      const id = `prop-${p.key}@${p.at.join()}`;
      const there = this.stage.find((o) => o.name === id);
      const want = !p.if || p.if(state);
      if (want && !there) {
        const x = p.at[0] * PLATE.w;
        const y = p.at[1] * PLATE.h;
        const actor = this.scene.add.image(x, y, `ding-${p.key}`).setOrigin(0.5, 1).setScale(p.scale ?? 1).setDepth(-2).setName(id);
        if (p.shadow) {
          const shadow = this.scene.add.image(x, y - 2, 'contact-shadow')
            .setDisplaySize(actor.displayWidth * 0.88, Math.max(12, actor.displayHeight * 0.07))
            .setDepth(-3).setName(`${id}-shadow`);
          this.stage.push(shadow);
        }
        this.stage.push(actor);
      } else if (!want && there) {
        there.destroy();
        const shadow = this.stage.find((o) => o.name === `${id}-shadow`);
        shadow?.destroy();
        this.stage = this.stage.filter((o) => o !== there && o !== shadow);
      }
    }
    for (const c of CHARS) {
      const here = state.unlocked.includes(c) && state.pos[c].room === room.id;
      const f = this.figures.get(c);
      if (here && !f) this.addFigure(c, state.pos[c].x, state.pos[c].y);
      else if (!here && f) {
        f.sprite.destroy();
        f.shadow.destroy();
        this.figures.delete(c);
      }
    }
  }

  private addFigure(c: CharId, x: number, y: number): void {
    const shadow = this.scene.add.image(0, 0, 'contact-shadow');
    const sprite = this.scene.add.sprite(0, 0, c).setOrigin(cast[c].anchor[0]!, cast[c].anchor[1]!);
    if (this.calm) sprite.setFrame(0);
    else sprite.play({ key: `${c}-idle`, startFrame: CHARS.indexOf(c) });
    this.stage.push(shadow, sprite);
    const f = { sprite, shadow, x, y };
    this.figures.set(c, f);
    this.put(f, c);
    if (x > 0.6) sprite.setFlipX(true);
  }

  private put(f: Figure, c: CharId): void {
    const { back, front } = this.room!.scale;
    const t = (f.y - back[0]) / (front[0] - back[0]);
    const mara = back[1] + (front[1] - back[1]) * Math.max(-0.2, Math.min(1.1, t));
    // Alle Figuren teilen dieselbe Pixelgröße; Größenunterschiede stecken in den Sprites.
    const k = mara / cast.mara.height;
    const px = Math.round(f.x * PLATE.w);
    const py = Math.round(f.y * PLATE.h);
    f.sprite.setPosition(px, py).setScale(k).setDepth(py);
    f.shadow.setPosition(px, py - 2 * k).setDisplaySize(cast[c].frameWidth * k * 0.68, 21 * k).setDepth(py - 1);
  }

  /** Läuft auf dem kürzesten Weg. false, wenn ein neuer Auftrag dazwischenkam. */
  async walk(c: CharId, to: Point): Promise<boolean> {
    const id = ++this.walkId;
    const f = this.figures.get(c);
    if (!f || !this.room) return true;
    const path = findPath(this.room.walk, [f.x, f.y], to);
    if (path.length < 2 || (Math.abs(f.x - to[0]) < 0.004 && Math.abs(f.y - to[1]) < 0.006)) return true;
    this.pinned = null;
    if (!this.calm) f.sprite.play(`${c}-walk`, true);
    for (const p of path.slice(1)) {
      if (Math.abs(p[0] - f.x) > 0.003) f.sprite.setFlipX(p[0] < f.x);
      const arrived = await this.leg(id, f, c, p);
      if (!arrived) return false;
    }
    if (!this.calm) f.sprite.play(`${c}-idle`);
    return true;
  }

  private leg(id: number, f: Figure, c: CharId, to: Point): Promise<boolean> {
    return new Promise((done) => {
      let footDistance = 0;
      const step = (_: number, delta: number) => {
        if (id !== this.walkId || !f.sprite.active) {
          this.scene.events.off('update', step);
          if (f.sprite.active && id !== this.walkId && !this.calm) f.sprite.play(`${c}-idle`, true);
          return done(false);
        }
        const dx = (to[0] - f.x) * PLATE.w;
        const dy = (to[1] - f.y) * PLATE.h * 1.7;
        const d = Math.hypot(dx, dy);
        const go = (Math.min(delta, 150) / 1000) * 390 * f.sprite.scale;
        footDistance += Math.min(go, d) / Math.max(.1, f.sprite.scale);
        if (footDistance >= 99) { footDistance %= 99; this.onStep(); }
        if (d <= go || d < 1) {
          f.x = to[0];
          f.y = to[1];
          this.put(f, c);
          this.scene.events.off('update', step);
          return done(true);
        }
        f.x += ((to[0] - f.x) * go) / d;
        f.y += ((to[1] - f.y) * go) / d;
        this.put(f, c);
      };
      this.scene.events.on('update', step);
    });
  }

  stop(): void {
    this.walkId++;
  }

  place(c: CharId): { x: number; y: number } | null {
    const f = this.figures.get(c);
    return f ? { x: f.x, y: f.y } : null;
  }

  face(c: CharId, x: number): void {
    const f = this.figures.get(c);
    if (f && Math.abs(x - f.x) > 0.01) f.sprite.setFlipX(x < f.x);
  }

  /** Kopfposition in Plattenanteilen, für Sprechtext und Klickfläche. */
  box(c: CharId): { x: number; y: number; w: number; h: number } | null {
    const f = this.figures.get(c);
    if (!f) return null;
    const h = (cast[c].height * f.sprite.scale) / PLATE.h;
    const w = (cast[c].frameWidth * f.sprite.scale * 0.66) / PLATE.w;
    return { x: f.x - w / 2, y: f.y - h, w, h };
  }

  private tick(time: number, delta: number): void {
    const f = this.figures.get(this.active);
    if (f) {
      const down = Math.max(0, Math.min(PLATE.h - this.height, f.y * PLATE.h - this.height * 0.86));
      const home = follow(f.x, this.width);
      const side = this.pinned ?? (this.spotlight === null ? home : reveal(home, this.width, this.spotlight, this.width * 0.2));
      const near = (from: number, to: number) => (this.jump || this.calm || Math.abs(to - from) < 1 ? to : from + (to - from) * Math.min(1, delta / 260));
      this.top = near(this.top, down);
      this.left = near(this.left, side);
      this.jump = false;
      this.publishView();
    }
    if (this.calm) {
      for (const r of this.rain) r.setVisible(false);
    } else {
      this.rain.forEach((r, i) => {
        r.setVisible(true);
        r.tilePositionY -= delta * (i ? 0.62 : 0.5);
        r.tilePositionX += delta * (i ? 0.1 : 0.08);
      });
      for (const g of this.glows) {
        const n = Math.sin(time * 0.0017 + g.seed) * 0.05 + (Math.sin(time * 0.021 + g.seed * 3) > 0.985 ? -0.22 : 0);
        g.img.setAlpha(0.82 + n);
      }
    }
    this.signals(time);
  }

  private publishView(): void {
    const v = { left: Math.round(this.left), top: Math.round(this.top), width: this.width, height: this.height };
    this.scene.cameras.main.setScroll(v.left, v.top);
    this.onView(v);
  }

  private signals(time: number): void {
    if (!this.ring || !this.state || !this.room) return;
    this.ring.clear();
    this.def.signals?.({ g: this.ring, room: this.room.id, state: this.state, time, calm: this.calm });
  }
}
