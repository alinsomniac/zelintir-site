const host = document.querySelector('.hero-composition');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(pointer: fine)').matches;

if (host && !reducedMotion) {
  const canvas = document.createElement('canvas');
  canvas.className = 'hero-orb-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.setAttribute('role', 'presentation');
  host.append(canvas);

  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    depth: false,
    stencil: false,
    powerPreference: 'low-power',
    premultipliedAlpha: false
  });

  if (gl) {
    const vertexSource = `#version 300 es
      in vec2 a_position;
      out vec2 v_uv;
      void main() {
        v_uv = a_position * 0.5 + 0.5;
        gl_Position = vec4(a_position, 0.0, 1.0);
      }`;

    const fragmentSource = `#version 300 es
      precision highp float;
      in vec2 v_uv;
      out vec4 outColor;

      uniform vec2 u_resolution;
      uniform vec2 u_pointer;
      uniform float u_time;
      uniform float u_scroll;
      uniform float u_pulse;
      uniform float u_scene;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      void main() {
        vec2 uv = v_uv;
        float aspect = u_resolution.x / max(1.0, u_resolution.y);
        vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
        vec2 pointer = (u_pointer - 0.5) * vec2(aspect, 1.0);
        vec2 center = vec2(0.0, 0.015);
        vec2 q = p - center;

        float radius = 0.355;
        float distanceToCenter = length(q);
        float mask = 1.0 - smoothstep(radius - 0.006, radius + 0.012, distanceToCenter);
        float normalizedRadius = distanceToCenter / radius;
        float depth = sqrt(max(0.0, 1.0 - normalizedRadius * normalizedRadius));

        float pointerDistance = length(q - pointer * 0.16);
        float ripple = sin(pointerDistance * 43.0 - u_time * 1.8 + u_pulse * 3.2);
        float grain = noise(q * 12.0 + vec2(u_time * 0.11, -u_time * 0.08));
        float waveA = sin(q.x * 19.0 + u_time * 0.55 + grain * 2.3);
        float waveB = cos(q.y * 16.0 - u_time * 0.42 + grain * 1.7);
        float flow = waveA * waveB * 0.024;
        float interaction = ripple * exp(-pointerDistance * 5.0) * 0.018;
        float displacement = (flow + interaction) * (0.45 + depth);

        vec3 normal = normalize(vec3(q + vec2(displacement, -displacement * 0.7), depth));
        vec3 light = normalize(vec3(-0.48, 0.58, 0.94));
        vec3 view = vec3(0.0, 0.0, 1.0);
        float diffuse = max(dot(normal, light), 0.0);
        float fresnel = pow(1.0 - max(normal.z, 0.0), 2.6);
        float specular = pow(max(dot(reflect(-light, normal), view), 0.0), 28.0);
        float bands = 0.5 + 0.5 * sin(atan(q.y, q.x) * 3.0 + grain * 4.0 + u_time * 0.16 + u_scroll * 1.5);

        vec3 deep = vec3(0.045, 0.075, 0.045);
        vec3 moss = vec3(0.20, 0.32, 0.12);
        vec3 lime = vec3(0.76, 0.91, 0.36);
        vec3 ivory = vec3(0.87, 0.92, 0.73);

        float blend = smoothstep(0.05, 0.95, bands * 0.72 + diffuse * 0.28);
        vec3 color = mix(deep, moss, blend);
        color = mix(color, lime, smoothstep(0.54, 0.98, bands) * 0.56);
        color += ivory * specular * 0.7;
        color += lime * fresnel * 0.7;
        color *= 0.7 + diffuse * 0.55;

        if (u_scene > 0.5 && u_scene < 1.5) {
          float signal = smoothstep(0.57, 0.98, bands + grain * 0.16);
          color = mix(color, vec3(0.72, 0.83, 0.46), signal * 0.7);
          color += vec3(0.35, 0.43, 0.18) * pow(max(0.0, 1.0 - abs(q.y) * 2.2), 4.0);
        } else if (u_scene > 1.5) {
          float rings = 0.5 + 0.5 * sin(distanceToCenter * 82.0 - u_time * 1.2 + ripple * 0.6);
          color = mix(color, vec3(0.58, 0.72, 0.34), rings * 0.33);
        }

        float halo = exp(-max(0.0, distanceToCenter - radius) * 12.0) * 0.18;
        float alpha = mask * 0.98 + halo * (1.0 - mask);
        color += vec3(0.29, 0.42, 0.16) * halo;

        if (alpha < 0.004) discard;
        outColor = vec4(color, alpha);
      }`;

    function compileShader(type, source) {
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

    const vertexShader = compileShader(gl.VERTEX_SHADER, vertexSource);
    const fragmentShader = compileShader(gl.FRAGMENT_SHADER, fragmentSource);
    const program = gl.createProgram();

    if (vertexShader && fragmentShader && program) {
      gl.attachShader(program, vertexShader);
      gl.attachShader(program, fragmentShader);
      gl.linkProgram(program);

      if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
        const positions = new Float32Array([-1, -1, 3, -1, -1, 3]);
        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);

        gl.useProgram(program);
        const positionLocation = gl.getAttribLocation(program, 'a_position');
        gl.enableVertexAttribArray(positionLocation);
        gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

        const uniforms = {
          resolution: gl.getUniformLocation(program, 'u_resolution'),
          pointer: gl.getUniformLocation(program, 'u_pointer'),
          time: gl.getUniformLocation(program, 'u_time'),
          scroll: gl.getUniformLocation(program, 'u_scroll'),
          pulse: gl.getUniformLocation(program, 'u_pulse'),
          scene: gl.getUniformLocation(program, 'u_scene')
        };

        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.clearColor(0, 0, 0, 0);

        host.classList.add('has-webgl-orb');
        const visionOrbit = document.createElement('div');
        visionOrbit.className = 'hero-vision-orbit';
        visionOrbit.setAttribute('aria-hidden', 'true');
        for (let index = 0; index < 8; index += 1) {
          const ray = document.createElement('span');
          ray.style.setProperty('--ray-angle', `${index * 45}deg`);
          visionOrbit.append(ray);
        }
        host.append(visionOrbit);

        const switcher = document.createElement('div');
        switcher.className = 'orb-scene-switcher';
        switcher.setAttribute('role', 'group');
        switcher.setAttribute('aria-label', 'Change the abstract hero scene');
        switcher.innerHTML = `
          <button type="button" data-scene="0" aria-pressed="true"><span>01</span> FORM</button>
          <button type="button" data-scene="1" aria-pressed="false"><span>02</span> SIGNAL</button>
          <button type="button" data-scene="2" aria-pressed="false"><span>03</span> FLOW</button>`;
        host.append(switcher);

        let targetPointer = [0.5, 0.5];
        let currentPointer = [0.5, 0.5];
        let pulse = 0;
        let scene = 0;
        let scrollProgress = 0;
        let frame = 0;
        let visible = true;
        let lastTime = 0;
        let elapsed = 0;
        let width = 0;
        let height = 0;
        let pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);

        const resize = () => {
          const rect = host.getBoundingClientRect();
          pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
          width = Math.max(1, Math.round(rect.width * pixelRatio));
          height = Math.max(1, Math.round(rect.height * pixelRatio));
          if (canvas.width !== width || canvas.height !== height) {
            canvas.width = width;
            canvas.height = height;
            gl.viewport(0, 0, width, height);
            gl.uniform2f(uniforms.resolution, width, height);
          }
        };

        const render = (now) => {
          frame = 0;
          if (!visible || document.hidden) return;
          const delta = lastTime ? Math.min((now - lastTime) / 1000, 0.0333) : 0;
          lastTime = now;
          elapsed += delta;
          currentPointer[0] += (targetPointer[0] - currentPointer[0]) * 0.08;
          currentPointer[1] += (targetPointer[1] - currentPointer[1]) * 0.08;
          pulse *= 0.96;

          gl.clear(gl.COLOR_BUFFER_BIT);
          gl.useProgram(program);
          gl.uniform2f(uniforms.resolution, width, height);
          gl.uniform2f(uniforms.pointer, currentPointer[0], currentPointer[1]);
          gl.uniform1f(uniforms.time, elapsed);
          gl.uniform1f(uniforms.scroll, scrollProgress);
          gl.uniform1f(uniforms.pulse, pulse);
          gl.uniform1f(uniforms.scene, scene);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
          frame = window.requestAnimationFrame(render);
        };

        const start = () => {
          if (!frame && visible && !document.hidden) {
            lastTime = 0;
            frame = window.requestAnimationFrame(render);
          }
        };
        const stop = () => {
          if (frame) window.cancelAnimationFrame(frame);
          frame = 0;
          lastTime = 0;
        };

        const observer = new IntersectionObserver((entries) => {
          visible = entries.some((entry) => entry.isIntersecting);
          if (visible) start();
          else stop();
        }, { threshold: 0.02 });
        observer.observe(host);

        const resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(host);
        resize();

        if (finePointer) {
          host.addEventListener('pointermove', (event) => {
            const rect = host.getBoundingClientRect();
            targetPointer = [
              Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)),
              1 - Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height))
            ];
          }, { passive: true });
        }

        host.addEventListener('pointerdown', () => { pulse = 1; }, { passive: true });
        switcher.addEventListener('click', (event) => {
          const button = event.target.closest('button[data-scene]');
          if (!button) return;
          scene = Number(button.dataset.scene);
          switcher.querySelectorAll('button').forEach((item) => {
            item.setAttribute('aria-pressed', String(item === button));
          });
          start();
        });

        const updateScroll = () => {
          const rect = host.getBoundingClientRect();
          scrollProgress = Math.min(1, Math.max(0, (window.innerHeight - rect.top) / Math.max(1, window.innerHeight + rect.height)));
        };
        window.addEventListener('scroll', updateScroll, { passive: true });
        window.addEventListener('resize', () => { resize(); updateScroll(); }, { passive: true });
        document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
        updateScroll();
        start();

        canvas.addEventListener('webglcontextlost', (event) => {
          event.preventDefault();
          stop();
          observer.disconnect();
          resizeObserver.disconnect();
          host.classList.remove('has-webgl-orb');
          canvas.remove();
          switcher.remove();
          visionOrbit.remove();
        }, { once: true });
      } else {
        canvas.remove();
      }
    } else {
      canvas.remove();
    }
  }
}
