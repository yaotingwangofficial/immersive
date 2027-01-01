// Project a rectilinear camera ray into a 2:1 equirectangular video.
const vertex = `#version 300 es
out vec2 screen;
void main() {
  screen = gl_VertexID == 0 ? vec2(-1., -1.) :
           gl_VertexID == 1 ? vec2(3., -1.) : vec2(-1., 3.);
  gl_Position = vec4(screen, 0., 1.);
}`;

const fragment = `#version 300 es
precision highp float;
in vec2 screen;
uniform sampler2D frame;
uniform vec2 extent;
uniform vec2 view;
out vec4 color;
const float PI = 3.14159265359;
void main() {
  vec3 ray = normalize(vec3(screen * extent, 1.));
  float c = cos(view.y), s = sin(view.y);
  ray.yz = mat2(c, -s, s, c) * ray.yz;
  float longitude = atan(ray.x, ray.z) + view.x;
  float latitude = asin(clamp(ray.y, -1., 1.));
  color = texture(frame, vec2(0.5 + longitude / (2. * PI), 0.5 - latitude / PI));
}`;

export function panorama(canvas: HTMLCanvasElement, video: HTMLVideoElement,
                         onView: (yaw: number, pitch: number) => void, subjectOffset = 0) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false });
  if (!gl) return null;

  const program = gl.createProgram();
  if (!program) return null;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type);
    if (!shader) { gl.deleteProgram(program); return null; }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const view = gl.getUniformLocation(program, "view");
  const extent = gl.getUniformLocation(program, "extent");
  let yaw = 0, pitch = 0, horizontal = 1, vertical = 1;
  let heading = 0, moved = false, ready = false, visible = true;
  let callback = 0, animation = 0, lastTime = -1;

  function draw() {
    if (!ready || !visible || !gl) return;
    gl.uniform2f(view, yaw, pitch);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function reset() {
    moved = false;
    // The hero offsets the subject to leave room for its title.
    yaw = heading * Math.PI / 180 + Math.atan(horizontal * subjectOffset);
    pitch = -0.06;
    onView(yaw, pitch);
    draw();
  }

  function resize() {
    if (!gl || !canvas.clientHeight) return;
    const aspect = canvas.clientWidth / canvas.clientHeight;
    const scale = Math.min(devicePixelRatio, 1600 / Math.max(canvas.clientWidth, canvas.clientHeight));
    canvas.width = Math.round(canvas.clientWidth * scale);
    canvas.height = Math.round(canvas.clientHeight * scale);
    gl.viewport(0, 0, canvas.width, canvas.height);
    // Limit the long axis on ultra-wide displays and portrait phones.
    vertical = Math.min(1.35, Math.max(0.72, 1.28 / aspect), 1.75 / aspect);
    horizontal = vertical * aspect;
    gl.uniform2f(extent, horizontal, vertical);
    if (moved) draw(); else reset();
  }

  function turn(dx: number, dy: number) {
    moved = true;
    yaw -= dx * 2 * horizontal / canvas.clientWidth;
    pitch = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, pitch + dy * 2 * vertical / canvas.clientHeight));
    onView(yaw, pitch);
    draw();
  }

  function upload() {
    if (!gl || !visible || video.readyState < 2 || gl.isContextLost()) return;
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
    ready = true;
    draw();
    canvas.dataset.ready = "true";
  }

  function tick() {
    if (typeof video.requestVideoFrameCallback === "function") {
      upload();
      callback = video.requestVideoFrameCallback(tick);
    } else {
      if (video.currentTime !== lastTime) {
        lastTime = video.currentTime;
        upload();
      }
      animation = requestAnimationFrame(tick);
    }
  }

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) upload();
  });
  visibility.observe(canvas);
  video.addEventListener("loadeddata", upload);
  video.addEventListener("seeked", upload);
  resize();
  tick();
  return {
    turn, reset,
    setHeading(degrees: number) {
      heading = degrees;
      if (!moved) reset();
    },
    dispose() {
      observer.disconnect();
      visibility.disconnect();
      video.removeEventListener("loadeddata", upload);
      video.removeEventListener("seeked", upload);
      if (callback) video.cancelVideoFrameCallback(callback);
      cancelAnimationFrame(animation);
      gl.deleteTexture(texture);
      gl.deleteProgram(program);
      delete canvas.dataset.ready;
    }
  };
}
