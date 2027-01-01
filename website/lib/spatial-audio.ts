// ACN/SN3D [W,Y,Z,X] with +X forward, +Y left, +Z up.
// Decode into a head-relative cube of virtual speakers using Web Audio HRTFs.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export type AudioMode = "loading" | "spatial" | "fixed";

export function createField(context: BaseAudioContext) {
  const input = context.createChannelSplitter(4);
  const output = context.createGain();
  const speakers: { front: number; left: number; up: number; weights: AudioParam[] }[] = [];
  for (const front of [-1, 1]) for (const left of [-1, 1]) for (const up of [-1, 1]) {
    const speaker = context.createPanner();
    speaker.panningModel = "HRTF";
    speaker.rolloffFactor = 0;
    speaker.setPosition(-left, up, -front);
    speaker.connect(output);
    const weights = Array.from({ length: 4 }, (_, channel) => {
      const gain = context.createGain();
      gain.gain.value = channel === 0 ? 1 / 8 : 0;
      input.connect(gain, channel);
      gain.connect(speaker);
      return gain.gain;
    });
    speakers.push({ front, left, up, weights });
  }

  function orient(yaw: number, pitch: number) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const now = context.currentTime;
    for (const { front, left, up, weights } of speakers) {
      // Rotate each speaker into world coordinates. Positive video yaw looks right.
      // Cube coordinates are unnormalized to include the sqrt(3) max-rE factor.
      const horizontal = front * cp - up * sp;
      const y = left * cy - horizontal * sy;
      const z = front * sp + up * cp;
      const x = horizontal * cy + left * sy;
      weights[1].setTargetAtTime(y / 8, now, 0.012);
      weights[2].setTargetAtTime(z / 8, now, 0.012);
      weights[3].setTargetAtTime(x / 8, now, 0.012);
    }
  }
  return { input, output, orient };
}

export function spatialPlayer(video: HTMLVideoElement, report: (mode: AudioMode) => void) {
  const context = new AudioContext({ latencyHint: "interactive" });
  // Unlock Web Audio synchronously inside the initial sound-button gesture.
  void context.resume().catch(() => {});
  const field = createField(context);
  const limiter = context.createDynamicsCompressor();
  limiter.threshold.value = -5;
  limiter.knee.value = 4;
  limiter.ratio.value = 12;
  field.output.connect(limiter).connect(context.destination);
  const buffers = new Map<string, Promise<AudioBuffer>>();
  const controller = new AbortController();
  let active: AudioBuffer | undefined;
  let source: AudioBufferSourceNode | undefined;
  let generation = 0, start = 0, rate = 1;

  function load(file: string) {
    const cached = buffers.get(file);
    if (cached) return cached;
    const promise = fetch(basePath + "/foa/" + file + ".wav", { signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error("Missing FOA track");
        const buffer = await context.decodeAudioData(await response.arrayBuffer());
        if (buffer.numberOfChannels !== 4) throw new Error("FOA requires four channels");
        return buffer;
      });
    buffers.set(file, promise);
    return promise;
  }

  function stop() {
    source?.stop();
    source?.disconnect();
    source = undefined;
  }

  function sync() {
    if (!active || video.paused || video.seeking || video.ended || video.readyState < 2) {
      stop();
      return;
    }
    const time = video.currentTime;
    if (time >= active.duration) return;
    if (source && video.playbackRate === rate && Math.abs((context.currentTime - start) * rate - time) < 0.08) return;
    stop();
    source = context.createBufferSource();
    source.buffer = active;
    rate = video.playbackRate;
    source.playbackRate.value = rate;
    source.connect(field.input);
    start = context.currentTime - time / rate;
    source.start(0, time);
  }

  async function play(file: string, next?: string) {
    const ticket = ++generation;
    stop();
    // Let the embedded binaural track cover a slow network fetch.
    video.muted = false;
    active = undefined;
    report("loading");
    try {
      const [, buffer] = await Promise.all([context.resume(), load(file)]);
      if (ticket !== generation) return;
      video.muted = true;
      active = buffer;
      sync();
      report("spatial");
      // Only prefetch after the current clip has sound.
      if (next) void load(next).catch(() => buffers.delete(next));
    } catch {
      if (ticket !== generation) return;
      active = undefined;
      stop();
      video.muted = false;
      report("fixed");
    }
  }

  for (const name of ["playing", "seeked", "timeupdate", "ratechange"]) {
    video.addEventListener(name, sync, { signal: controller.signal });
  }
  for (const name of ["pause", "waiting", "seeking", "ended", "emptied"]) {
    video.addEventListener(name, stop, { signal: controller.signal });
  }
  return {
    play, orient: field.orient,
    mute() {
      generation++;
      active = undefined;
      stop();
      video.muted = true;
      void context.suspend();
    },
    dispose() {
      generation++;
      controller.abort();
      stop();
      void context.close();
    }
  };
}
