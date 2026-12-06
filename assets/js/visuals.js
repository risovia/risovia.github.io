const calmMotion = matchMedia("(prefers-reduced-motion: reduce)");

if ("IntersectionObserver" in window && !calmMotion.matches) {
  const sectionEntry = new IntersectionObserver((sections, observer) => {
    sections.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      target.classList.add("section-entering");
      observer.unobserve(target);
    });
  }, { threshold: 0.12 });

  document.querySelectorAll("main > section:not(.hero), main .article-intro, main .guide-section").forEach((section) => sectionEntry.observe(section));
}

const stage = document.querySelector("[data-signal-stage]");
if (stage) {
  const canvas = stage.querySelector("canvas");
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const duration = 4400;
    let width = 0;
    let height = 0;
    let frame = 0;
    let started = 0;
    let visible = false;

    const lanes = [
      { x: 0.15, y: 0.22, bend: 0.38, end: 0.24 },
      { x: 0.12, y: 0.33, bend: 0.44, end: 0.31 },
      { x: 0.08, y: 0.45, bend: 0.51, end: 0.38 },
      { x: 0.10, y: 0.57, bend: 0.58, end: 0.45 },
      { x: 0.16, y: 0.69, bend: 0.65, end: 0.52 },
      { x: 0.23, y: 0.80, bend: 0.72, end: 0.59 },
    ];

    function trace(lane) {
      return [
        [lane.x * width, lane.y * height],
        [(lane.bend - 0.12) * width, lane.y * height],
        [lane.bend * width, lane.end * height],
        [0.94 * width, lane.end * height],
      ];
    }

    function pointOnPath(points, fraction) {
      const lengths = points.slice(1).map(([x, y], i) => Math.hypot(x - points[i][0], y - points[i][1]));
      let distance = fraction * lengths.reduce((sum, length) => sum + length, 0);
      for (let i = 0; i < lengths.length; i += 1) {
        const length = lengths[i];
        if (distance <= length && length > 0) {
          const mix = distance / length;
          return points[i].map((start, axis) => start + (points[i + 1][axis] - start) * mix);
        }
        distance -= length;
      }
      return points[points.length - 1];
    }

    function drawDocumentStack(progress) {
      const size = Math.min(115, width * 0.20);
      const drift = progress === null ? 0 : Math.sin(progress * Math.PI) * 8;
      ctx.save();
      ctx.translate(width * 0.77, Math.max(34, height * 0.105) - drift);
      ctx.rotate(-0.15);
      for (let layer = 2; layer >= 0; layer -= 1) {
        const shift = layer * 9;
        ctx.beginPath();
        ctx.rect(-size * 0.5 + shift, -15 + shift * 0.6, size, size * 0.63);
        ctx.fillStyle = layer ? "rgba(98, 42, 27, .58)" : "rgba(132, 52, 31, .75)";
        ctx.fill();
        ctx.strokeStyle = layer ? "rgba(255, 150, 103, .43)" : "rgba(255, 177, 130, .77)";
        ctx.stroke();
      }
      for (let row = 0; row < 3; row += 1) {
        ctx.fillStyle = row === 1 ? "#ffae85" : "rgba(255, 194, 164, .49)";
        ctx.fillRect(-size * 0.35, -3 + row * 9, size * (row === 1 ? .57 : .42), 1.5);
      }
      ctx.restore();
    }

    function draw(progress) {
      if (!width || !height) return;
      ctx.clearRect(0, 0, width, height);
      ctx.lineWidth = 1;
      const unit = Math.max(19, width / 24);
      ctx.fillStyle = "rgba(255, 175, 137, .20)";
      for (let x = unit; x < width; x += unit) {
        for (let y = unit; y < height; y += unit) ctx.fillRect(x, y, 1, 1);
      }

      lanes.forEach((lane, i) => {
        const points = trace(lane);
        ctx.beginPath();
        ctx.moveTo(...points[0]);
        points.slice(1).forEach((point) => ctx.lineTo(...point));
        ctx.strokeStyle = i % 2 ? "rgba(255, 128, 83, .46)" : "rgba(255, 163, 109, .29)";
        ctx.stroke();

        const [startX, startY] = points[0];
        ctx.fillStyle = "rgba(255, 177, 130, .67)";
        ctx.fillRect(startX - 2, startY - 2, 4, 4);

        const fraction = progress === null
          ? 0.32 + i * 0.06
          : Math.min(1, Math.max(0, (progress - i * 0.055) * 1.64));
        const [dotX, dotY] = pointOnPath(points, fraction);
        const halo = ctx.createRadialGradient(dotX, dotY, 1, dotX, dotY, 16);
        halo.addColorStop(0, "rgba(255, 159, 109, .82)");
        halo.addColorStop(1, "rgba(255, 115, 64, 0)");
        ctx.fillStyle = halo;
        ctx.fillRect(dotX - 16, dotY - 16, 32, 32);
        ctx.beginPath();
        ctx.arc(dotX, dotY, 2.4, 0, Math.PI * 2);
        ctx.fillStyle = "#ffb48f";
        ctx.fill();
      });
      drawDocumentStack(progress);
    }

    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      draw(null);
    }

    function step(now) {
      const progress = Math.min(1, (now - started) / duration);
      draw(progress);
      frame = progress < 1 ? requestAnimationFrame(step) : 0;
    }

    function play() {
      if (!visible || frame || calmMotion.matches || document.hidden) return;
      started = performance.now();
      frame = requestAnimationFrame(step);
    }

    function resize() {
      const { width: boxWidth, height: boxHeight } = canvas.getBoundingClientRect();
      width = boxWidth;
      height = boxHeight;
      const scale = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      draw(null);
    }

    if ("ResizeObserver" in window) new ResizeObserver(resize).observe(stage);
    else window.addEventListener("resize", resize);
    resize();

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) play();
        else stop();
      }, { threshold: 0.12 }).observe(stage);
    }
    stage.addEventListener("pointerenter", play);
    document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
    calmMotion.addEventListener("change", () => { if (calmMotion.matches) stop(); });
  }
}
