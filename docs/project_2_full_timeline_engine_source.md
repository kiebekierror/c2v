# project2.zip (Source Layout)

> This document contains the full project structure and source code.
> Create the files using the paths below.
> All comments are intentionally detailed and human-readable for future modification.

---

# Folder Structure

```txt
project2/
├── index.html
├── package.json
├── tsconfig.json
├── src/
│   ├── main.ts
│   ├── server.ts
│   ├── core/
│   │   ├── engine.ts
│   │   ├── animation.ts
│   │   ├── recorder.ts
│   │   ├── stateStore.ts
│   │   ├── overlay.ts
│   │   ├── intro.ts
│   │   ├── outro.ts
│   │   └── timeline.ts
│   ├── ui/
│   │   ├── canvasUi.ts
│   │   ├── htmlUi.ts
│   │   └── elements/
│   │       ├── canvasElement.ts
│   │       ├── buttonElement.ts
│   │       └── progressBarElement.ts
│   └── animations/
│       └── countdown/
│           └── countdown.ts
```

---

# package.json

```json
{
  "name": "timeline-engine",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "build": "tsc",
    "start": "npm run build && node dist/server.js"
  },
  "devDependencies": {
    "typescript": "^5.0.0",
    "@types/node": "20.5.3"
  }
}
```

---

# tsconfig.json

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "moduleResolution": "Node",
    "strict": true,
    "outDir": "dist",
    "rootDir": "src",
    "esModuleInterop": true,
    "forceConsistentCasingInFileNames": true,
    "skipLibCheck": true
  },
  "include": ["src/**/*"]
}
```

---

# index.html

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Timeline Engine</title>

    <style>
        body {
            margin: 0;
            background: #111;
            color: white;
            font-family: sans-serif;
            overflow: hidden;
        }

        #html-ui {
            position: fixed;
            top: 10px;
            left: 10px;
            z-index: 9999;
            background: rgba(0,0,0,0.7);
            padding: 12px;
            border-radius: 10px;
        }

        #canvas-wrapper {
            width: 100vw;
            height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
            overflow: hidden;
        }

        /*
            Important:
            The internal canvas resolution remains 1080x1920.
            Only the viewport display is scaled.
        */
        #canvas {
            transform-origin: center center;
            image-rendering: auto;
            border: 1px solid #333;
        }
    </style>
</head>
<body>

<div id="html-ui"></div>

<div id="canvas-wrapper">
    <canvas id="canvas"></canvas>
</div>

<script type="module" src="./dist/main.js"></script>

</body>
</html>
```

---

# src/core/stateStore.ts

```ts
/*
    Shared state store.

    Both HTML UI and Canvas UI read/write here.
    This avoids conflicting states.

    Think of this as:

    "Single Source Of Truth"
*/

export class StateStore {
    public isRecording: boolean = false;

    public progress: number = 0;

    public fps: number = 60;

    public duration: number = 10;
}
```

---

# src/core/overlay.ts

```ts
export class Overlay {
    public render(ctx: CanvasRenderingContext2D): void {
        // Default overlay does nothing.
    }
}
```

---

# src/core/intro.ts

```ts
export class Intro {
    public render(
        ctx: CanvasRenderingContext2D,
        title: string,
        frame: number,
        totalFrames: number
    ): void {
        ctx.save();

        ctx.fillStyle = "rgba(0,0,0,0.7)";
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

        ctx.fillStyle = "white";
        ctx.font = "bold 64px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        ctx.fillText(
            title,
            ctx.canvas.width / 2,
            ctx.canvas.height / 2
        );

        ctx.restore();
    }
}
```

---

# src/core/outro.ts

```ts
export class Outro {
    public render(ctx: CanvasRenderingContext2D): void {
        ctx.save();

        ctx.fillStyle = "rgba(0,0,0,0.7)";
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

        ctx.fillStyle = "white";
        ctx.font = "bold 48px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        ctx.fillText(
            "Thanks for watching",
            ctx.canvas.width / 2,
            ctx.canvas.height / 2
        );

        ctx.restore();
    }
}
```

---

# src/core/animation.ts

```ts
import { Intro } from "./intro";
import { Outro } from "./outro";
import { Overlay } from "./overlay";

/*
    Base animation class.

    Every animation inherits from here.

    The engine controls:
    - FPS
    - Resolution
    - Recording

    The animation controls:
    - Visual logic
    - Intro override
    - Overlay override
    - Outro override
*/

export abstract class Animation {
    public title: string = "Untitled Animation";

    protected fps: number;
    protected duration: number;

    public intro: Intro;
    public overlay: Overlay;
    public outro: Outro;

    constructor(fps: number, duration: number) {
        this.fps = fps;
        this.duration = duration;

        this.intro = new Intro();
        this.overlay = new Overlay();
        this.outro = new Outro();
    }

    public getDuration(): number {
        return this.duration;
    }

    public getTotalFrames(): number {
        return this.duration * this.fps;
    }

    public abstract render(
        ctx: CanvasRenderingContext2D,
        frame: number
    ): void;
}
```

---

# src/core/recorder.ts

```ts
/*
    Recorder wrapper.

    This is intentionally simple for the first version.

    Future versions may support:
    - deterministic offline rendering
    - audio tracks
    - UI recording
    - compositing
*/

export class Recorder {
    private mediaRecorder: MediaRecorder | null = null;

    private chunks: Blob[] = [];

    public start(canvas: HTMLCanvasElement): void {
        const stream = canvas.captureStream(60);

        this.mediaRecorder = new MediaRecorder(stream, {
            mimeType: "video/webm;codecs=vp9"
        });

        this.mediaRecorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
                this.chunks.push(event.data);
            }
        };

        this.mediaRecorder.onstop = () => {
            const blob = new Blob(this.chunks, {
                type: "video/webm"
            });

            const url = URL.createObjectURL(blob);

            const a = document.createElement("a");
            a.href = url;
            a.download = "output.webm";
            a.click();

            this.chunks = [];
        };

        this.mediaRecorder.start();
    }

    public stop(): void {
        this.mediaRecorder?.stop();
    }
}
```

---

# src/core/timeline.ts

```ts
import { Animation } from "./animation";

/*
    Timeline manages:

    Intro
    Main Animation
    Overlay
    Outro

    Current version:
    - single main animation
    - fixed intro/outro duration
*/

export class Timeline {
    private animation: Animation;

    private introFrames: number = 120;
    private outroFrames: number = 120;

    constructor(animation: Animation) {
        this.animation = animation;
    }

    public getTotalFrames(): number {
        return (
            this.introFrames +
            this.animation.getTotalFrames() +
            this.outroFrames
        );
    }

    public render(
        ctx: CanvasRenderingContext2D,
        frame: number
    ): void {
        const animationFrames = this.animation.getTotalFrames();

        if (frame < this.introFrames) {
            this.animation.intro.render(
                ctx,
                this.animation.title,
                frame,
                this.introFrames
            );

            return;
        }

        const animationStart = this.introFrames;
        const animationEnd = animationStart + animationFrames;

        if (frame >= animationStart && frame < animationEnd) {
            const localFrame = frame - animationStart;

            this.animation.render(ctx, localFrame);
            this.animation.overlay.render(ctx);

            return;
        }

        this.animation.outro.render(ctx);
    }
}
```

---

# src/core/engine.ts

```ts
import { Timeline } from "./timeline";
import { Animation } from "./animation";
import { Recorder } from "./recorder";
import { StateStore } from "./stateStore";

export class Engine {
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;

    private width: number;
    private height: number;

    private fps: number;

    private timeline: Timeline | null = null;

    private recorder: Recorder;

    private state: StateStore;

    constructor(
        canvasId: string,
        width: number,
        height: number,
        fps: number
    ) {
        const canvas = document.getElementById(canvasId);

        if (!(canvas instanceof HTMLCanvasElement)) {
            throw new Error("Canvas not found");
        }

        const ctx = canvas.getContext("2d");

        if (!ctx) {
            throw new Error("2D context not available");
        }

        this.canvas = canvas;
        this.ctx = ctx;

        this.width = width;
        this.height = height;

        this.fps = fps;

        this.recorder = new Recorder();

        this.state = new StateStore();

        this.setupCanvas();
        this.fitCanvasToViewport();

        window.addEventListener("resize", () => {
            this.fitCanvasToViewport();
        });
    }

    private setupCanvas(): void {
        this.canvas.width = this.width;
        this.canvas.height = this.height;
    }

    /*
        Internal resolution remains unchanged.

        Only display size changes.
    */
    private fitCanvasToViewport(): void {
        const scaleX = window.innerWidth / this.width;
        const scaleY = window.innerHeight / this.height;

        const scale = Math.min(scaleX, scaleY);

        this.canvas.style.transform = `scale(${scale})`;
    }

    public setAnimation(animation: Animation): void {
        this.timeline = new Timeline(animation);
    }

    public getRecorder(): Recorder {
        return this.recorder;
    }

    public getStateStore(): StateStore {
        return this.state;
    }

    public getCanvas(): HTMLCanvasElement {
        return this.canvas;
    }

    public start(): void {
        if (!this.timeline) {
            return;
        }

        let frame = 0;

        const totalFrames = this.timeline.getTotalFrames();

        const loop = () => {
            if (!this.timeline) {
                return;
            }

            this.ctx.clearRect(0, 0, this.width, this.height);

            this.timeline.render(this.ctx, frame);

            this.state.progress = frame / totalFrames;

            frame++;

            if (frame < totalFrames) {
                requestAnimationFrame(loop);
            }
        };

        loop();
    }
}
```

---

# src/ui/elements/canvasElement.ts

```ts
export abstract class CanvasElement {
    public abstract render(ctx: CanvasRenderingContext2D): void;
}
```

---

# src/ui/elements/buttonElement.ts

```ts
import { CanvasElement } from "./canvasElement";

export class ButtonElement extends CanvasElement {
    constructor(
        private x: number,
        private y: number,
        private width: number,
        private height: number,
        private text: string
    ) {
        super();
    }

    public render(ctx: CanvasRenderingContext2D): void {
        ctx.save();

        ctx.fillStyle = "#333";
        ctx.fillRect(this.x, this.y, this.width, this.height);

        ctx.fillStyle = "white";
        ctx.font = "24px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        ctx.fillText(
            this.text,
            this.x + this.width / 2,
            this.y + this.height / 2
        );

        ctx.restore();
    }
}
```

---

# src/ui/elements/progressBarElement.ts

```ts
import { CanvasElement } from "./canvasElement";

export class ProgressBarElement extends CanvasElement {
    constructor(private progress: number) {
        super();
    }

    public setProgress(progress: number): void {
        this.progress = progress;
    }

    public render(ctx: CanvasRenderingContext2D): void {
        const width = ctx.canvas.width * 0.8;
        const height = 20;

        const x = (ctx.canvas.width - width) / 2;
        const y = ctx.canvas.height - 80;

        ctx.save();

        ctx.fillStyle = "#333";
        ctx.fillRect(x, y, width, height);

        ctx.fillStyle = "#00ffff";
        ctx.fillRect(x, y, width * this.progress, height);

        ctx.restore();
    }
}
```

---

# src/ui/canvasUi.ts

```ts
import { Engine } from "../core/engine";
import { ProgressBarElement } from "./elements/progressBarElement";

/*
    Canvas UI.

    This is not just a debug UI.

    This UI itself can become part of the video.
*/

export class CanvasUi {
    private engine: Engine;

    private progressBar: ProgressBarElement;

    constructor(engine: Engine) {
        this.engine = engine;

        this.progressBar = new ProgressBarElement(0);
    }

    public render(ctx: CanvasRenderingContext2D): void {
        const progress = this.engine
            .getStateStore()
            .progress;

        this.progressBar.setProgress(progress);

        this.progressBar.render(ctx);
    }
}
```

---

# src/ui/htmlUi.ts

```ts
import { Engine } from "../core/engine";

export class HtmlUi {
    private engine: Engine;

    constructor(engine: Engine) {
        this.engine = engine;
    }

    public attach(containerId: string): void {
        const container = document.getElementById(containerId);

        if (!container) {
            return;
        }

        container.innerHTML = `
            <button id="startBtn">Start</button>
            <button id="recordBtn">Record</button>
        `;

        const startBtn = document.getElementById("startBtn");
        const recordBtn = document.getElementById("recordBtn");

        startBtn?.addEventListener("click", () => {
            this.engine.start();
        });

        recordBtn?.addEventListener("click", () => {
            this.engine
                .getRecorder()
                .start(this.engine.getCanvas());
        });
    }
}
```

---

# src/animations/countdown/countdown.ts

```ts
import { Animation } from "../../core/animation";

/*
    First example animation.

    Simple countdown.

    This intentionally stays simple.
    The goal is validating the framework structure.
*/

export class Countdown extends Animation {
    constructor(duration: number) {
        super(60, duration);

        this.title = "10 Second Countdown";
    }

    public render(
        ctx: CanvasRenderingContext2D,
        frame: number
    ): void {
        const secondsLeft = Math.max(
            this.duration - Math.floor(frame / this.fps),
            0
        );

        ctx.save();

        ctx.fillStyle = "#111";
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

        ctx.fillStyle = "white";
        ctx.font = "bold 160px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        ctx.fillText(
            secondsLeft.toString(),
            ctx.canvas.width / 2,
            ctx.canvas.height / 2
        );

        ctx.restore();
    }
}
```

---

# src/server.ts

```ts
import http from "http";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rootDir = path.join(__dirname, "../");

const server = http.createServer((req, res) => {
    const requestPath = req.url === "/"
        ? "/index.html"
        : req.url || "/index.html";

    const filePath = path.join(rootDir, requestPath);

    fs.readFile(filePath, (error, data) => {
        if (error) {
            res.writeHead(404);
            res.end("Not Found");
            return;
        }

        res.writeHead(200);
        res.end(data);
    });
});

server.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
});
```

---

# src/main.ts

```ts
import { Engine } from "./core/engine";
import { HtmlUi } from "./ui/htmlUi";
import { Countdown } from "./animations/countdown/countdown";

/*
    First boot sequence.

    Later this can become:
    - animation loader
    - preset loader
    - plugin system
*/

const engine = new Engine(
    "canvas",
    1080,
    1920,
    60
);

const htmlUi = new HtmlUi(engine);
htmlUi.attach("html-ui");

const animation = new Countdown(10);

engine.setAnimation(animation);
```

---

# Run Instructions

```bash
npm install
npm run start
```

Open:

```txt
http://localhost:3000
```

---

# Current Limitations

This is intentionally NOT over-designed yet.

Current version does NOT include:

- deterministic offline renderer
- audio timeline
- multi-animation sequencing
- plugin loader
- scene graph
- interaction scripting
- asset manager
- export scheduler
- compositing pipeline
- canvas UI interaction system

Those can be added later after the runtime stabilizes.

