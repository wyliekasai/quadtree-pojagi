let PANEL_WIDTH = 360;
let PANEL_HEIGHT = 360;
let MIN_WIDTH = 30;
let MIN_HEIGHT = 25;
let NUM_POINTS = 8;

let arrPoints = [];
let quadStart;

let accentList = ['#ffdd9e', '#bde2ff', '#c2dca7'];
let backgroundList = ['#fffeeb', '#f8f7e2',  '#f2f1cf'];
// More contrast
// let backgroundList = ['#000000', '#555555', '#FFFFFF'];


class qPoint {
  constructor(x, y) {
    this.x = x;
    this.y = y;
  }
}

class Quad {
  constructor(x, y, w, h) {
    this.x = x;
    this.y = y;
    this.width = w;
    this.height = h;
    this.hasChildren = false;
    this.topLeftTree = null;
    this.topRightTree = null;
    this.botLeftTree = null;
    this.botRightTree = null;
    this.color = null;

    // Determine accent or background
    if (random() < 0.1875) {
      this.color = random(accentList);
    } else {
      this.color = random(backgroundList);
    }
  }

  growLeaves(qPoint) {
    // Null check
    if (qPoint === null) {
      return;
    }

    // Box is already too small
    if (this.width / 2 <= MIN_WIDTH ||
        this.height / 2 <= MIN_HEIGHT) {
      return;
    }

    let midX = ceil(this.x + (this.width/2));
    let midY = ceil(this.y + (this.height/2));

    if (!this.hasChildren) {
      // Generate children
      this.topLeftTree = new Quad(this.x, this.y, midX - this.x, midY - this.y);
      this.topRightTree = new Quad(midX, this.y, this.x + this.width - midX, midY - this.y);
      this.botLeftTree = new Quad(this.x, midY, midX - this.x, this.y + this.height - midY,);
      this.botRightTree = new Quad(midX, midY, this.x + this.width - midX, this.y + this.height - midY);
  
      this.hasChildren = true;
    }
    
    // Only split the correct child further
    if (qPoint.y <= midY) {  // Implies top half
      if (qPoint.x <= midX) {  // Implies topLeft
        this.topLeftTree.growLeaves(qPoint);
      } else { // Implies topRight
        this.topRightTree.growLeaves(qPoint);
      } 
    } else { // Implies bottom half
      if (qPoint.x <= midX) {  // Implies botLet
        this.botLeftTree.growLeaves(qPoint);
      } else {  // Implies botRight
        this.botRightTree.growLeaves(qPoint);
      }
    }
  }

  drawQuads() {
    stroke('#ececda',)
    fill(this.color);
    rect(this.x, this.y, this.width, this.height);
    
    if (!this.hasChildren) {
      return;
    } else {
      this.topLeftTree.drawQuads();
      this.topRightTree.drawQuads();
      this.botLeftTree.drawQuads();
      this.botRightTree.drawQuads();
    }
  }
}

function setup() {
  createCanvas(PANEL_WIDTH, PANEL_HEIGHT);

  generatePoints();
  quadStart = new Quad(0, 0, width, height);
  generateQuadtree();
}

function generatePoints() {
  for (let i = 0; i < NUM_POINTS; i++) {
    let newX = int(random(0, PANEL_WIDTH));
    let newY = int(random(0, PANEL_HEIGHT));
    let newPoint = new qPoint(newX, newY);
    arrPoints.push(newPoint);
  }
}

function generateQuadtree() {
  for (qPoint of arrPoints) {
    quadStart.growLeaves(qPoint);
  }
}

function draw() {
  background(255);
  
  drawPoints();
  drawQuads();
  
  noLoop();
}

function drawPoints() {
  for (const onePoint of arrPoints) {
    stroke(0);
    fill(255);
    circle(onePoint.x, onePoint.y, 5);
  }
}

function drawQuads() {
  quadStart.drawQuads();
}

function keyPressed() {
  if (key === 's') {
    saveCanvas(`curtain-${str(Date.now())}.png`);
  }
}
