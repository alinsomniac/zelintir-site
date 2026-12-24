import './particle-experience.css';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(pointer: fine)').matches;
const stage = document.querySelector('.zelintir-atmosphere');
const canvas = stage?.querySelector('canvas');

if (stage && canvas) {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'low-power',
    premultipliedAlpha: false
  });

  if (gl) {
    const vertexSource = `#version 300 es
      precision highp float;
      in vec3 a_sphere;
      in vec3 a_ring;
      in vec3 a_ribbon;
      in vec3 a_helix;
      in vec3 a_core;
      in float a_seed;
      uniform float u_progress;
      uniform float u_time;
      uniform float u_aspect;
      uniform float u_pixel_ratio;
      uniform vec2 u_pointer;
      uniform float u_reduced;
      out vec3 v_color;
      out float v_alpha;

      vec3 shapeAt(float p) {
        float segment = min(floor(p * 4.0), 3.0);
        float local = fract(p * 4.0);
        local = local * local * (3.0 - 2.0 * local);
        if (segment < 0.5) return mix(a_sphere, a_ring, local);
        if (segment < 1.5) return mix(a_ring, a_ribbon, local);
        if (segment < 2.5) return mix(a_ribbon, a_helix, local);
        return mix(a_helix, a_core, local);
      }

      void main() {
        vec3 p = shapeAt(clamp(u_progress, 0.0, 0.9999));
        float drift = 1.0 - u_reduced;
        float phase = a_seed * 6.2831853;
        p += vec3(
          sin(u_time * 0.42 + phase + p.y) * 0.045,
          cos(u_time * 0.34 + phase * 1.7 + p.x) * 0.04,
          sin(u_time * 0.28 + phase * 0.7) * 0.055
        ) * drift;
        p.xy += (u_pointer - vec2(0.5)) * 0.13 * drift;

        float depth = 5.8 + p.z;
        float cameraScale = 0.68;
        vec2 projected = vec2(
          p.x / (depth * cameraScale * max(u_aspect, 0.65)),
          p.y / (depth * cameraScale)
        );
        gl_Position = vec4(projected, 0.0, 1.0);
        gl_PointSize = clamp((1.2 + a_seed * 2.1) * u_pixel_ratio * (5.8 / depth), 1.0, 5.2);

        vec3 ivory = vec3(0.72, 0.78, 0.64);
        vec3 lime = vec3(0.76, 0.94, 0.31);
        float accent = smoothstep(0.48, 0.96, fract(a_seed * 8.7 + u_progress * 0.42));
        v_color = mix(ivory, lime, accent);
        float sectionFade = 0.78 + 0.22 * sin(u_progress * 12.566 + a_seed * 3.0);
        v_alpha = (0.28 + a_seed * 0.43) * sectionFade;
      }`;

    const fragmentSource = `#version 300 es
      precision highp float;
      in vec3 v_color;
      in float v_alpha;
      out vec4 out_color;
      void main() {
        float distanceFromCenter = length(gl_PointCoord - vec2(0.5));
        if (distanceFromCenter > 0.5) discard;
        float core = 1.0 - smoothstep(0.08, 0.5, distanceFromCenter);
        float halo = exp(-distanceFromCenter * 8.0) * 0.38;
        out_color = vec4(v_color, v_alpha * (core * 0.62 + halo));
      }`;

    function compile(type, source) {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    }

    const vertexShader = compile(gl.VERTEX_SHADER, vertexSource);
    const fragmentShader = compile(gl.FRAGMENT_SHADER, fragmentSource);
    const program = gl.createProgram();

    if (vertexShader && fragmentShader && program) {
      gl.attachShader(program, vertexShader);
      gl.attachShader(program, fragmentShader);
      gl.linkProgram(program);

      if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
        const count = window.matchMedia('(max-width: 700px), (pointer: coarse)').matches ? 6200 : 14200;
        const sphere = new Float32Array(count * 3);
        const ring = new Float32Array(count * 3);
        const ribbon = new Float32Array(count * 3);
        const helix = new Float32Array(count * 3);
        const core = new Float32Array(count * 3);
        const seeds = new Float32Array(count);
        let seed = 928371;
        const random = () => {
          seed = (seed * 1664525 + 1013904223) >>> 0;
          return seed / 4294967296;
        };

        for (let i = 0; i < count; i += 1) {
          const r1 = random();
          const r2 = random();
          const r3 = random();
          const angle = r1 * Math.PI * 2;
          const latitude = Math.acos(2 * r2 - 1);
          const radius = 1.34 + r3 * 0.34;
          sphere.set([
            Math.sin(latitude) * Math.cos(angle) * radius,
            Math.cos(latitude) * radius,
            Math.sin(latitude) * Math.sin(angle) * radius
          ], i * 3);

          const around = r1 * Math.PI * 2;
          const tube = r2 * Math.PI * 2;
          const ringRadius = 1.28 + Math.cos(tube) * 0.38;
          ring.set([
            Math.cos(around) * ringRadius,
            Math.sin(around) * ringRadius,
            Math.sin(tube) * 0.38
          ], i * 3);

          const x = (r1 - 0.5) * 4.2;
          const y = (r2 - 0.5) * 2.5;
          ribbon.set([
            x,
            y,
            Math.sin(x * 1.45 + y * 0.72) * 0.48 + Math.cos(y * 2.0) * 0.18
          ], i * 3);

          const helixY = (r2 - 0.5) * 3.15;
          const helixAngle = r1 * Math.PI * 2 + helixY * 1.55;
          const helixRadius = 1.02 + 0.16 * Math.sin(helixY * 2.1);
          helix.set([
            Math.cos(helixAngle) * helixRadius,
            helixY,
            Math.sin(helixAngle) * helixRadius
          ], i * 3);

          const coreAngle = r1 * Math.PI * 2;
          const coreRadius = 0.36 + r3 * 0.35;
          core.set([
            Math.cos(coreAngle) * coreRadius,
            (r2 - 0.5) * 0.55,
            Math.sin(coreAngle) * coreRadius
          ], i * 3);

          seeds[i] = random();
        }

        gl.useProgram(program);
        const attributes = [
          ['a_sphere', sphere, 3],
          ['a_ring', ring, 3],
          ['a_ribbon', ribbon, 3],
          ['a_helix', helix, 3],
          ['a_core', core, 3],
          ['a_seed', seeds, 1]
        ];

        for (const [name, values, size] of attributes) {
          const location = gl.getAttribLocation(program, name);
          const buffer = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
          gl.bufferData(gl.ARRAY_BUFFER, values, gl.STATIC_DRAW);
          gl.enableVertexAttribArray(location);
          gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
        }

        const uniforms = {
          progress: gl.getUniformLocation(program, 'u_progress'),
          time: gl.getUniformLocation(program, 'u_time'),
          aspect: gl.getUniformLocation(program, 'u_aspect'),
          pixelRatio: gl.getUniformLocation(program, 'u_pixel_ratio'),
          pointer: gl.getUniformLocation(program, 'u_pointer'),
          reduced: gl.getUniformLocation(program, 'u_reduced')
        };

        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
        gl.clearColor(0, 0, 0, 0);

        let width = 1;
        let height = 1;
        let pixelRatio = 1;
        let targetProgress = 0;
        let currentProgress = 0;
        let time = 0;
        let lastFrame = 0;
        let frame = 0;
        let visible = true;
        let pointer = [0.5, 0.5];
        let targetPointer = [0.5, 0.5];

        const resize = () => {
          pixelRatio = Math.min(window.devicePixelRatio || 1, 1.35);
          width = Math.max(1, Math.round(window.innerWidth * pixelRatio));
          height = Math.max(1, Math.round(window.innerHeight * pixelRatio));
          canvas.width = width;
          canvas.height = height;
          gl.viewport(0, 0, width, height);
        };

        const updateProgress = () => {
          const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
          targetProgress = Math.min(0.999, Math.max(0, window.scrollY / maxScroll));
        };

        const render = (now) => {
          frame = 0;
          if (!visible || document.hidden) return;
          if (!reducedMotion && now - lastFrame < 24) {
            frame = window.requestAnimationFrame(render);
            return;
          }
          const delta = lastFrame ? Math.min((now - lastFrame) / 1000, 0.04) : 0;
          lastFrame = now;
          if (!reducedMotion) {
            time += delta;
            currentProgress += (targetProgress - currentProgress) * 0.075;
            pointer[0] += (targetPointer[0] - pointer[0]) * 0.08;
            pointer[1] += (targetPointer[1] - pointer[1]) * 0.08;
          }

          gl.clear(gl.COLOR_BUFFER_BIT);
          gl.useProgram(program);
          gl.uniform1f(uniforms.progress, reducedMotion ? 0 : currentProgress);
          gl.uniform1f(uniforms.time, time);
          gl.uniform1f(uniforms.aspect, width / Math.max(1, height));
          gl.uniform1f(uniforms.pixelRatio, pixelRatio);
          gl.uniform2f(uniforms.pointer, pointer[0], pointer[1]);
          gl.uniform1f(uniforms.reduced, reducedMotion ? 1 : 0);
          gl.drawArrays(gl.POINTS, 0, count);

          if (!reducedMotion) frame = window.requestAnimationFrame(render);
        };

        const start = () => {
          if (!frame && visible && !document.hidden && !reducedMotion) {
            lastFrame = 0;
            frame = window.requestAnimationFrame(render);
          }
          if (reducedMotion && !frame) render(0);
        };

        const stop = () => {
          if (frame) window.cancelAnimationFrame(frame);
          frame = 0;
          lastFrame = 0;
        };

        const visibilityObserver = new IntersectionObserver((entries) => {
          visible = entries.some((entry) => entry.isIntersecting);
          if (visible) start();
          else stop();
        }, { threshold: 0 });
        visibilityObserver.observe(stage);

        const resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(document.documentElement);
        resize();
        updateProgress();

        window.addEventListener('scroll', () => {
          updateProgress();
          if (!reducedMotion) start();
        }, { passive: true });
        window.addEventListener('resize', () => {
          resize();
          updateProgress();
          start();
        }, { passive: true });

        if (finePointer) {
          window.addEventListener('pointermove', (event) => {
            targetPointer = [
              Math.min(1, Math.max(0, event.clientX / Math.max(1, window.innerWidth))),
              1 - Math.min(1, Math.max(0, event.clientY / Math.max(1, window.innerHeight)))
            ];
          }, { passive: true });
        }

        document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
        canvas.addEventListener('webglcontextlost', (event) => {
          event.preventDefault();
          stop();
          visibilityObserver.disconnect();
          resizeObserver.disconnect();
          stage.classList.add('is-fallback');
          canvas.remove();
        }, { once: true });

        stage.classList.add('is-ready');
        start();
      } else {
        stage.classList.add('is-fallback');
        canvas.remove();
      }
    } else {
      stage.classList.add('is-fallback');
      canvas.remove();
    }
  } else {
    stage.classList.add('is-fallback');
    canvas.remove();
  }
}
