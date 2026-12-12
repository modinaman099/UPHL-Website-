// Scroll-scrubbed image sequence on a <canvas>. Knows nothing about what the
// frames depict: it only needs a count and a URL per frame, so production
// renders can replace temporary frames without changes here.
//
// Loading is progressive: priority frames first (so any jump has a frame to
// show), then the frames nearest the current position. show() always draws the
// nearest frame that has loaded, and never animates on its own.
export class FrameSequence {
  private images: (HTMLImageElement | undefined)[];
  private state: Uint8Array; // 0 idle, 1 loading, 2 ready, 3 failed
  private target = 0;
  private drawn = -1;
  private inFlight = 0;
  private started = false;
  private dead = false;
  private ctx: CanvasRenderingContext2D | null;

  constructor(
    private canvas: HTMLCanvasElement,
    private count: number,
    private url: (index: number) => string,
    private priority: number[],
    private concurrency = 6,
    private only?: Set<number>, // restrict loading to these frames (reduced motion / data saver)
  ) {
    this.images = new Array(count);
    this.state = new Uint8Array(count);
    this.ctx = canvas.getContext("2d");
  }

  start() {
    if (this.started) return;
    this.started = true;
    this.pump();
  }

  show(index: number) {
    this.target = Math.max(0, Math.min(this.count - 1, index));
    this.draw();
    if (this.started) this.pump();
  }

  destroy() {
    this.dead = true;
    this.images.forEach((img) => img && (img.onload = img.onerror = null));
    this.images = [];
  }

  private nextToLoad() {
    for (const i of this.priority) if (this.state[i] === 0) return i;
    for (let d = 0; d < this.count; d++) {
      for (const i of [this.target + d, this.target - d]) {
        if (i >= 0 && i < this.count && this.state[i] === 0 && (!this.only || this.only.has(i))) return i;
      }
    }
    return -1;
  }

  private pump() {
    while (!this.dead && this.inFlight < this.concurrency) {
      const i = this.nextToLoad();
      if (i < 0) return;
      this.state[i] = 1;
      this.inFlight++;
      const img = new Image();
      img.decoding = "async";
      const done = (ok: boolean) => {
        if (this.dead) return;
        this.state[i] = ok ? 2 : 3;
        this.inFlight--;
        if (ok) this.draw();
        this.pump();
      };
      img.onload = () => done(true);
      img.onerror = () => done(false);
      img.src = this.url(i);
      this.images[i] = img;
    }
  }

  private draw() {
    if (!this.ctx) return;
    let best = -1;
    for (let d = 0; d < this.count && best < 0; d++) {
      if (this.state[this.target - d] === 2) best = this.target - d;
      else if (this.state[this.target + d] === 2) best = this.target + d;
    }
    if (best < 0 || best === this.drawn) return;
    const img = this.images[best]!;
    if (this.canvas.width !== img.naturalWidth) {
      this.canvas.width = img.naturalWidth;
      this.canvas.height = img.naturalHeight;
    }
    this.ctx.drawImage(img, 0, 0);
    this.drawn = best;
  }
}
