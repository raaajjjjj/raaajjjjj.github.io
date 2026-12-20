import { useEffect, useRef } from "react";

interface HeroShaderCanvasProps {
  theme: "dark" | "light";
}

const VERT_SRC = `#version 300 es
in vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG_SRC = `#version 300 es
precision highp float;
uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_mouse;
uniform float u_is_dark;
out vec4 outColor;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = p * 2.04 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  float aspect = u_resolution.x / max(1.0, u_resolution.y);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
  vec2 m = (u_mouse - 0.5) * vec2(aspect, 1.0);

  // Subtle latent belief contour field
  float field = fbm(p * 2.3 + vec2(u_time * 0.055, -u_time * 0.04));
  float contour = smoothstep(0.045, 0.0, abs(fract(field * 6.5) - 0.5));

  // Soft 90-degree directional FOV cone anchored toward pointer
  vec2 to_p = p - m;
  float dist = length(to_p);
  float glow = exp(-dist * dist * 4.2);
  float grid_x = smoothstep(0.018, 0.0, abs(fract(p.x * 5.0) - 0.5));
  float grid_y = smoothstep(0.018, 0.0, abs(fract(p.y * 5.0) - 0.5));
  float grid = max(grid_x, grid_y) * 0.16;

  if (u_is_dark > 0.5) {
    vec3 bg = vec3(0.023, 0.031, 0.047);
    vec3 amber = vec3(0.96, 0.62, 0.043);
    vec3 emerald = vec3(0.063, 0.725, 0.506);
    vec3 col = bg;
    col += emerald * contour * 0.095;
    col += amber * glow * 0.17;
    col += emerald * glow * field * 0.10;
    col += vec3(0.45, 0.52, 0.65) * grid * (0.35 + glow * 0.8);
    // Vignette
    col *= smoothstep(1.35, 0.25, length(p * vec2(0.85, 1.0)));
    outColor = vec4(col, 1.0);
  } else {
    vec3 bg = vec3(0.965, 0.957, 0.933);
    vec3 amber = vec3(0.85, 0.46, 0.02);
    vec3 emerald = vec3(0.02, 0.59, 0.41);
    vec3 col = bg;
    col -= emerald * contour * 0.045;
    col += amber * glow * 0.08;
    col -= vec3(0.18, 0.22, 0.28) * grid * 0.18;
    outColor = vec4(col, 1.0);
  }
}
`;

export function HeroShaderCanvas({ theme }: HeroShaderCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeRef = useRef(theme);
  themeRef.current = theme;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      powerPreference: "low-power",
    });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const locPos = gl.getAttribLocation(prog, "a_pos");
    const locTime = gl.getUniformLocation(prog, "u_time");
    const locRes = gl.getUniformLocation(prog, "u_resolution");
    const locMouse = gl.getUniformLocation(prog, "u_mouse");
    const locDark = gl.getUniformLocation(prog, "u_is_dark");

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let active = true;
    let contextLost = false;
    const targetMouse = { x: 0.72, y: 0.55 };
    const smoothMouse = { x: 0.72, y: 0.55 };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      targetMouse.x = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      targetMouse.y = Math.min(1, Math.max(0, 1 - (e.clientY - rect.top) / rect.height));
    };

    const onLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onRestored = () => {
      contextLost = false;
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const io = new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting;
    });
    io.observe(canvas);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);

    const draw = (ms: number) => {
      if (!contextLost && active && document.visibilityState === "visible") {
        smoothMouse.x += (targetMouse.x - smoothMouse.x) * 0.08;
        smoothMouse.y += (targetMouse.y - smoothMouse.y) * 0.08;

        gl.useProgram(prog);
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.enableVertexAttribArray(locPos);
        gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, 0, 0);
        gl.uniform1f(locTime, reduced ? 0.0 : ms * 0.001);
        gl.uniform2f(locRes, canvas.width, canvas.height);
        gl.uniform2f(locMouse, smoothMouse.x, smoothMouse.y);
        gl.uniform1f(locDark, themeRef.current === "dark" ? 1.0 : 0.0);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
      if (!reduced) {
        raf = requestAnimationFrame(draw);
      }
    };

    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
