(() => {
  const canvas = document.getElementById('board');
  const ctx = canvas.getContext('2d');
  const scoreEl = document.getElementById('score');
  const bestEl = document.getElementById('best');
  const statusEl = document.getElementById('status');
  const overlay = document.getElementById('overlay');
  const startButton = document.getElementById('startButton');

  const CELLS = 30;
  const CELL = canvas.width / CELLS;
  const STEP_MS = 105;
  let snake, direction, nextDirection, food, score = 0;
  let best = Number(localStorage.getItem('snake-best') || 0);
  let running = false, paused = false, lastTime = 0, accumulator = 0;
  bestEl.textContent = String(best).padStart(3, '0');

  function reset() {
    snake = [{x:14,y:15},{x:13,y:15},{x:12,y:15},{x:11,y:15}];
    direction = {x:1,y:0};
    nextDirection = {x:1,y:0};
    score = 0;
    placeFood();
    updateScore();
    draw();
  }

  function placeFood() {
    do {
      food = {x:Math.floor(Math.random()*CELLS), y:Math.floor(Math.random()*CELLS)};
    } while (snake.some(p => p.x === food.x && p.y === food.y));
  }

  function updateScore() {
    scoreEl.textContent = String(score).padStart(3, '0');
    if (score > best) {
      best = score;
      bestEl.textContent = String(best).padStart(3, '0');
      localStorage.setItem('snake-best', String(best));
    }
  }

  function setDirection(x, y) {
    if (x === -direction.x && y === -direction.y) return;
    nextDirection = {x,y};
  }

  function step() {
    direction = nextDirection;
    const head = snake[0];
    const next = {
      x:(head.x + direction.x + CELLS) % CELLS,
      y:(head.y + direction.y + CELLS) % CELLS
    };
    snake.unshift(next);
    if (next.x === food.x && next.y === food.y) {
      score += 10;
      updateScore();
      placeFood();
    } else {
      snake.pop();
    }
    // Endless mode: edges wrap and self-collision is intentionally ignored.
  }

  function roundedRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  }

  function draw() {
    ctx.fillStyle = '#091323';
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.strokeStyle = 'rgba(126,154,194,.075)';
    ctx.lineWidth = 1;
    for (let i=0;i<=CELLS;i++) {
      const p=i*CELL;
      ctx.beginPath(); ctx.moveTo(p,0); ctx.lineTo(p,canvas.height); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0,p); ctx.lineTo(canvas.width,p); ctx.stroke();
    }

    ctx.fillStyle = '#ff9b72';
    roundedRect(food.x*CELL+5,food.y*CELL+5,CELL-10,CELL-10,7);
    snake.forEach((part,index) => {
      const inset=index===0?2:3, x=part.x*CELL+inset, y=part.y*CELL+inset;
      const size=CELL-inset*2;
      ctx.fillStyle=index===0?'#d4ff9d':'#b7f36b';
      roundedRect(x,y,size,size,index===0?7:5);
      if(index===0) {
        ctx.fillStyle='#263d24';
        const eyes = direction.x !== 0
          ? [{x:x+size*.68,y:y+size*.27},{x:x+size*.68,y:y+size*.68}]
          : [{x:x+size*.27,y:y+size*.68},{x:x+size*.68,y:y+size*.68}];
        eyes.forEach(e=>{ctx.beginPath();ctx.arc(e.x,e.y,2.1,0,Math.PI*2);ctx.fill();});
      }
    });
  }

  function frame(time) {
    if (!running || paused) return;
    if (!lastTime) lastTime=time;
    accumulator += Math.min(time-lastTime,250);
    lastTime=time;
    while(accumulator>=STEP_MS) { step(); accumulator-=STEP_MS; }
    draw();
    requestAnimationFrame(frame);
  }

  function start() {
    if (running && !paused) return;
    if (!running) reset();
    running=true; paused=false; lastTime=0; accumulator=0;
    statusEl.textContent='PLAYING';
    overlay.classList.add('hidden');
    requestAnimationFrame(frame);
  }

  function togglePause() {
    if (!running) { start(); return; }
    paused=!paused;
    statusEl.textContent=paused?'PAUSED':'PLAYING';
    if (paused) {
      overlay.innerHTML='<div class="overlay-icon">Ⅱ</div><h2>Take your time.</h2><p>Press Space or tap resume when you are ready.</p><button id="resumeButton" class="primary-button">Resume <span>→</span></button>';
      overlay.classList.remove('hidden');
      document.getElementById('resumeButton').addEventListener('click',togglePause);
    } else {
      overlay.classList.add('hidden'); lastTime=0; requestAnimationFrame(frame);
    }
  }

  function restart() {
    running=false; paused=false; reset();
    statusEl.textContent='READY';
    overlay.innerHTML='<div class="overlay-icon">↗</div><h2>Ready when you are.</h2><p>Use the arrow keys or WASD to move.</p><button id="startButton" class="primary-button">Start game <span>→</span></button>';
    overlay.classList.remove('hidden');
    document.getElementById('startButton').addEventListener('click',start);
  }

  document.addEventListener('keydown',e=>{
    const keys={
      ArrowUp:[0,-1],w:[0,-1],W:[0,-1],
      ArrowDown:[0,1],s:[0,1],S:[0,1],
      ArrowLeft:[-1,0],a:[-1,0],A:[-1,0],
      ArrowRight:[1,0],d:[1,0],D:[1,0]
    };
    if(keys[e.key]) { e.preventDefault(); setDirection(...keys[e.key]); if(!running) start(); }
    if(e.code==='Space') { e.preventDefault(); togglePause(); }
    if(e.key.toLowerCase()==='r') restart();
  });

  let touchStart=null;
  canvas.addEventListener('touchstart',e=>{touchStart={x:e.changedTouches[0].clientX,y:e.changedTouches[0].clientY};},{passive:true});
  canvas.addEventListener('touchend',e=>{
    if(!touchStart) return;
    const dx=e.changedTouches[0].clientX-touchStart.x;
    const dy=e.changedTouches[0].clientY-touchStart.y;
    if(Math.max(Math.abs(dx),Math.abs(dy))>18) {
      if(Math.abs(dx)>Math.abs(dy)) setDirection(Math.sign(dx),0);
      else setDirection(0,Math.sign(dy));
      if(!running) start();
    }
    touchStart=null;
  },{passive:true});

  startButton.addEventListener('click',start);
  reset();
})();
