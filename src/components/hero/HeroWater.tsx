"use client";
import { useEffect, useRef } from "react";
import { pool } from "@/lib/pool";
import { Surface, swell } from "@/lib/surface";
import { onTickWhileVisible, prefersStill } from "@/lib/ticker";
import { fragment, vertex } from "./water.frag";

const COLUMNS = 220;

export function HeroWater() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const stage = canvas.closest<HTMLElement>("[data-hero-stage]")!;
    const name = stage.querySelector<HTMLElement>("[data-hero-name]")!;
    const portrait = stage.querySelector<HTMLImageElement>("[data-hero-portrait]")!;
    let dead = false;
    let cleanup = () => {};

    // The ball needs the waterline even when nothing moves.
    let level = 0;
    let drained = 0;
    const measureLevel = () => {
      level = stage.querySelector<HTMLElement>("[data-hero-pool]")!.offsetTop;
    };
    const strip = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--strip-px")) || 52;
    const ball = () => Math.min(44, 24 + innerWidth * 0.014);
    /** The ball floats beside the portrait. Without room for it, it stays on the navigation. */
    let room = true;
    const measureRoom = () => {
      const free = portrait.getBoundingClientRect().left;
      room = free > ball() * 2.4;
      pool.heroBallX = room ? (free * 0.48) / innerWidth : 0.86;
    };
    measureLevel();
    measureRoom();

    if (prefersStill()) {
      pool.set("hero", { level: () => (room && level - scrollY > -60 ? level - scrollY : null), ball: ball() });
      const onResize = () => { measureLevel(); measureRoom(); };
      addEventListener("resize", onResize);
      return () => { removeEventListener("resize", onResize); pool.remove("hero"); };
    }

    Promise.all([document.fonts.ready, portrait.decode().catch(() => {})]).then(() => {
      if (!dead) cleanup = start();
    });

    function start() {
      const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "low-power" });
      const program = gl && build(gl);
      if (!gl || !program) {
        pool.set("hero", { level: () => (room && level - scrollY > -60 ? level - scrollY : null), ball: ball() });
        return () => {};
      }
      const at = (id: string) => gl.getUniformLocation(program, id);
      const u = Object.fromEntries(
        ["size", "ratio", "time", "level", "rest", "stir", "portraitBox", "name", "portrait", "surface", "deep", "foam", "lime"].map((k) => [k, at(k)]),
      );
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const p = gl.getAttribLocation(program, "p");
      gl.enableVertexAttribArray(p);
      gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);

      const css = getComputedStyle(document.documentElement);
      for (const c of ["deep", "foam", "lime"]) gl.uniform3fv(u[c]!, rgb(css.getPropertyValue(`--${c}`)));

      const texture = (unit: number, filter: number, shrink = filter) => {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, shrink);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      };
      texture(0, gl.LINEAR);
      texture(1, gl.LINEAR, gl.LINEAR_MIPMAP_LINEAR);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, portrait);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      texture(2, gl.NEAREST);
      gl.uniform1i(u.name!, 0);
      gl.uniform1i(u.portrait!, 1);
      gl.uniform1i(u.surface!, 2);

      const water = new Surface(COLUMNS);
      let w = 0, h = 0, ratio = 1, quality = 1, feet = 0;
      const box = [0, 0, 0, 0];
      const letters = document.createElement("canvas");

      const resize = () => {
        w = stage.clientWidth;
        h = stage.clientHeight;
        if (!w || !h) return;
        measureLevel();
        measureRoom();
        ratio = Math.min(devicePixelRatio || 1, 1.75) * quality;
        canvas.width = Math.round(w * ratio);
        canvas.height = Math.round(h * ratio);
        gl.viewport(0, 0, canvas.width, canvas.height);
        drawName(letters, name, stage, w, h, Math.min(devicePixelRatio || 1, 2));
        gl.activeTexture(gl.TEXTURE0);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, letters);
        const s = stage.getBoundingClientRect(), r = portrait.getBoundingClientRect();
        box.splice(0, 4, r.left - s.left, r.top - s.top, r.width, r.height);
        // On tall screens the photograph ends above the floor, so it sinks with the water.
        feet = Math.max(0, h - strip() + 12 - (box[1]! + box[3]!));
        gl.uniform1f(u.rest!, level);
        gl.uniform2f(u.size!, w, h);
        gl.uniform1f(u.ratio!, canvas.height / h);
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(stage);

      // The pointer pushes water down when it crosses the line.
      let px = -1, py = 0;
      const stir = { x: 0, y: 0, dx: 0, dy: 0 };
      const move = (e: PointerEvent) => {
        const box = stage.getBoundingClientRect();
        const x = e.clientX - box.left, y = e.clientY - box.top;
        if (px >= 0) {
          const near = 1 - Math.min(Math.abs(y - now) / 90, 1);
          const crossed = (py - now) * (y - now) < 0;
          const speed = Math.min(Math.hypot(x - px, y - py), 60);
          if (near > 0) water.disturb(x / w, Math.sign(y - py || 1) * speed * 0.045 * near, 4);
          if (crossed) water.disturb(x / w, (y - py) * 0.12, 5);
          stir.dx = clamp(stir.dx + (x - px) * 0.5, 46);
          stir.dy = clamp(stir.dy + (y - py) * 0.5, 46);
        }
        px = stir.x = x;
        py = stir.y = y;
      };
      const leave = () => (px = -1);
      stage.addEventListener("pointermove", move);
      stage.addEventListener("pointerleave", leave);

      let now = level, lastScroll = scrollY, slow = 0, seen = 0;
      pool.set("hero", {
        ball: ball(),
        splash: (x, force) => water.disturb(x, force, 6),
        level: (x, t) => {
          const top = stage.getBoundingClientRect().top;
          return !room || top + h < 0 ? null : top + now + water.at(x / w) + swell(x, t, 5);
        },
      });

      const stop = onTickWhileVisible(stage, (t, dt) => {
        const track = stage.parentElement!.offsetHeight - h;
        drained = track > 0 ? Math.min(Math.max(scrollY / track, 0), 1) : 0;
        const ease = drained * drained * (3 - 2 * drained);
        // Once drained, the level stays with the navigation while the section scrolls away.
        const floor = h - strip() - Math.min(0, stage.getBoundingClientRect().top);
        now = level + (floor - level) * ease;
        stage.style.setProperty("--words", String(Math.max(0, 1 - drained * 3.2)));
        const moved = scrollY - lastScroll;
        lastScroll = scrollY;
        if (Math.abs(moved) > 1) {
          const push = Math.max(-1.6, Math.min(1.6, moved * 0.02));
          water.disturb(Math.random(), push, 8);
        }
        water.step(dt);
        gl.activeTexture(gl.TEXTURE2);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, COLUMNS, 1, 0, gl.RED, gl.FLOAT, water.y);
        gl.uniform1f(u.time!, t % 3600);
        gl.uniform1f(u.level!, now);
        gl.uniform4f(u.portraitBox!, box[0]!, box[1]! + feet * ease, box[2]!, box[3]!);
        gl.uniform4f(u.stir!, stir.x, stir.y, stir.dx, stir.dy);
        stir.dx *= Math.exp(-3.2 * dt);
        stir.dy *= Math.exp(-3.2 * dt);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        if (!stage.dataset.live) stage.dataset.live = "";

        // Slow device: draw fewer pixels instead of fewer frames.
        if (seen++ > 20 && quality > 0.6) {
          slow = dt > 0.026 ? slow + 1 : Math.max(0, slow - 0.5);
          if (slow > 24) { quality -= 0.2; slow = 0; seen = 0; resize(); }
        }
      });

      const lost = (e: Event) => { e.preventDefault(); stop(); delete stage.dataset.live; };
      canvas.addEventListener("webglcontextlost", lost);
      return () => {
        stop();
        ro.disconnect();
        stage.removeEventListener("pointermove", move);
        stage.removeEventListener("pointerleave", leave);
        canvas.removeEventListener("webglcontextlost", lost);
        delete stage.dataset.live;
      };
    }

    return () => {
      dead = true;
      cleanup();
      pool.remove("hero");
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" />;
}

const clamp = (v: number, most: number) => Math.max(-most, Math.min(most, v));

/** Copies the heading letter by letter, so kerning and position match the page exactly. */
function drawName(target: HTMLCanvasElement, name: HTMLElement, stage: HTMLElement, w: number, h: number, ratio: number) {
  target.width = Math.round(w * ratio);
  target.height = Math.round(h * ratio);
  const c = target.getContext("2d")!;
  c.scale(ratio, ratio);
  const style = getComputedStyle(name);
  c.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  c.fillStyle = "#fff";
  const m = c.measureText("R");
  const box = stage.getBoundingClientRect();
  const r = document.createRange();
  for (const span of name.querySelectorAll("span")) {
    const text = span.firstChild!;
    for (let i = 0; i < text.textContent!.length; i++) {
      r.setStart(text, i);
      r.setEnd(text, i + 1);
      const g = r.getBoundingClientRect();
      // The glyph box is as tall as the font, so its baseline sits one ascent down.
      const baseline = g.top + (g.height + m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2;
      c.fillText(text.textContent![i]!, g.left - box.left, baseline - box.top);
    }
  }
}

function rgb(hex: string) {
  const n = parseInt(hex.trim().slice(1), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function build(gl: WebGL2RenderingContext) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}
