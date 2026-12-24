// Two stationary, sampled waves frame the circuit without animating the text.
(() => {
  if (typeof ResizeObserver === 'undefined') return;
  const canvas = document.querySelector('.phase-field');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;
  function paint() {
    const {clientWidth:w,clientHeight:h} = canvas;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(dpr*w);
    canvas.height = Math.round(dpr*h);
    ctx.scale(dpr,dpr);
    const columns = Math.min(205, Math.round(w / 5.7));
    const rows = Math.min(42, Math.round(h / 10));
    for (const top of [false,true]) {
      for (let j=0; j<rows; j++) {
        const t = j/(rows-1);
        ctx.fillStyle = top ? '#6288ff' : '#479aff';
        for (let i=0; i<=columns; i++) {
          const u = i/columns;
          const x = w*u;
          const phase = 7.8*u - 1.65*t;
          const envelope = Math.sin(Math.PI*t);
          const height = top ?
            .045 - .13*Math.sin(phase+.3) + .36*(t-.5) :
            .89 - .18*Math.sin(phase+.8) + .45*(t-.5);
          const y = h*height;
          if (y<0 || y>h) continue;
          // Keep the winding surface brightest along the crests and outer edges.
          const edge = Math.min(1, Math.max(0, .5-Math.cos(phase)));
          const clear = Math.min(1,Math.pow(Math.abs(height-.48)*2.65,2));
          const fade = Math.min(1,Math.max(0,(u-.04)*2.4));
          ctx.globalAlpha = fade*clear*envelope*(.24+.52*edge)*(top ? .74 : 1);
          ctx.beginPath();
          ctx.arc(x,y,.58+.65*envelope+.19*edge,0,Math.PI*2);
          ctx.fill();
        }
      }
    }
  }
  new ResizeObserver(paint).observe(canvas);
})();
