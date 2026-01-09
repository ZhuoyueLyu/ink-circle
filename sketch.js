let strokes = [];
let numStrokes = 10;
let MIN_GAP = 50; // gap

function setup() {
  let c = createCanvas(windowWidth, windowHeight);
  c.parent(document.body);
  background(255);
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
  background(255, 12);
  translate(width / 2, height / 2);

  for (let s of strokes) {
    s.update();
    s.display();
  }
}

class InkStroke {
  constructor(r, d) {
    this.radius = r;
    this.depth = d;

    this.angle = random(TWO_PI);
    this.speed = random(0.0012, 0.0022);
    this.offset = random(5000);
  }

  update() {
    this.angle += this.speed;
  }

  display() {
    let steps = 60;
    beginShape();

    for (let i = 0; i < steps; i++) {
      let t = this.angle + i * 0.015;

      let x = cos(t) * this.radius * this.depth;
      let y = sin(t) * this.radius * this.depth;

      let w = map(
        noise(this.offset + frameCount * 0.01 + i * 0.1),
        0, 1,
        5.5, 7.5
      );
      strokeWeight(w);

      let alpha = map(i, 0, steps - 1, 5, 150);
      stroke(0, alpha);

      vertex(x, y);
    }

    endShape();
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}