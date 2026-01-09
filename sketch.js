let strokes = [];
let numStrokes = 12;
let MIN_GAP = 40; 

function setup() {
  let c = createCanvas(windowWidth, windowHeight);
  c.parent(document.body);
  noFill();

  let minR = 100;
  let maxR = min(width, height) * 0.45;
  let effectiveRadii = [];

  for (let i = 0; i < numStrokes; i++) {
    let placed = false;
    let attempts = 0;

    while (!placed && attempts < 200) {
      attempts++;
      let r = random(minR, maxR);
      let depth = random(0.55, 1.0);
      let effectiveR = r * depth;

      let ok = true;
      for (let er of effectiveRadii) {
        if (abs(er - effectiveR) < MIN_GAP) {
          ok = false;
          break;
        }
      }

      if (ok) {
        effectiveRadii.push(effectiveR);
        strokes.push(new InkStroke(r, depth));
        placed = true;
      }
    }
  }
}

function draw() {
  background(255); 
  
  translate(width / 2, height / 2);

  let mx = mouseX - width / 2;
  let my = mouseY - height / 2;

  for (let s of strokes) {
    s.update();
    s.display(mx, my);
  }
}

class InkStroke {
  constructor(r, d) {
    this.radius = r;
    this.depth = d;
    
    this.angle = random(TWO_PI);
    this.speed = random(0.001, 0.004); 
    this.noiseOffset = random(100);
    
    // --- CHANGE 1: INCREASED CAPACITY ---
    // Changed from 150 to 1000. 
    // This stores more history points, making the line roughly 6-7x longer.
    this.capacity = 1000; 
    
    this.history = []; 
  }

  update() {
    this.angle += this.speed;

    let x = cos(this.angle) * this.radius * this.depth;
    let y = sin(this.angle) * this.radius * this.depth;
    
    this.history.push({
      x: x,
      y: y,
      noiseIdx: this.noiseOffset + frameCount * 0.01,
      currentWidth: 6, 
      currentAlpha: 0  
    });

    if (this.history.length > this.capacity) {
      this.history.shift(); 
    }
  }

  display(mx, my) {
    let influenceRadius = 180;
    
    if (this.history.length < 2) return;

    for (let i = 0; i < this.history.length - 1; i++) {
      let p1 = this.history[i];
      let p2 = this.history[i+1];

      let d = dist(p1.x, p1.y, mx, my);
      
      let influence = map(d, 0, influenceRadius, 0, 1);
      influence = constrain(influence, 0, 1);
      influence = pow(influence, 0.5); 

      let noiseW = map(noise(p1.noiseIdx), 0, 1, 10, 12);
      let targetWidth = lerp(0.5, noiseW, influence);

      p1.currentWidth = lerp(p1.currentWidth, targetWidth, 0.15);

      // --- CHANGE 2: SMOOTHER FADE ---
      // Calculate linear progress (0.0 at tail, 1.0 at head)
      let progress = map(i, 0, this.history.length, 0, 1);
      
      // We apply a power (exponent) to the progress.
      // Ideally, pow(progress, 3) makes the values stay near 0 much longer
      // before ramping up. This creates a very long, subtle "ghost" tail.
      let easeProgress = pow(progress, 3); 

      let baseAlpha = easeProgress * 200; 
      
      let targetAlpha = baseAlpha * map(influence, 0, 1, 0.3, 1.0);
      
      p1.currentAlpha = lerp(p1.currentAlpha, targetAlpha, 0.1);

      strokeWeight(p1.currentWidth);
      stroke(0, p1.currentAlpha);
      line(p1.x, p1.y, p2.x, p2.y);
    }
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}