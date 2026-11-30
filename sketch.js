let PANEL_WIDTH = 360;
let PANEL_HEIGHT = 360;
let MIN_WIDTH = 30;
let MIN_HEIGHT = 25;
let NUM_POINTS = 8;
let DIVISIONS = 8;

let arrPoints = [];
let quadStart;

let accentList = ["#ffdd9e", "#bde2ff", "#c2dca7"];
let backgroundList = ["#fffeeb", "#f8f7e2", "#f2f1cf"];
// More contrast
// let backgroundList = ['#000000', '#555555', '#FFFFFF'];

let measurements = false;
let saveString;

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

  growLeaves(qqPoint) {
    // Null check
    if (qqPoint === null) {
      return;
    }

    // Box is already too small
    if (this.width / 2 < MIN_WIDTH || this.height / 2 < MIN_HEIGHT) {
      return;
    }

    let midX = ceil(this.x + this.width / 2);
    let midY = ceil(this.y + this.height / 2);

    if (!this.hasChildren) {
      // Generate children
      this.topLeftTree = new Quad(this.x, this.y, midX - this.x, midY - this.y);
      this.topRightTree = new Quad(
        midX,
        this.y,
        this.x + this.width - midX,
        midY - this.y,
      );
      this.botLeftTree = new Quad(
        this.x,
        midY,
        midX - this.x,
        this.y + this.height - midY,
      );
      this.botRightTree = new Quad(
        midX,
        midY,
        this.x + this.width - midX,
        this.y + this.height - midY,
      );

      this.hasChildren = true;
    }

    // Only split the correct child further
    if (qqPoint.y <= midY) {
      // Implies top half
      if (qqPoint.x <= midX) {
        // Implies topLeft
        this.topLeftTree.growLeaves(qqPoint);
      } else {
        // Implies topRight
        this.topRightTree.growLeaves(qqPoint);
      }
    } else {
      // Implies bottom half
      if (qqPoint.x <= midX) {
        // Implies botLet
        this.botLeftTree.growLeaves(qqPoint);
      } else {
        // Implies botRight
        this.botRightTree.growLeaves(qqPoint);
      }
    }
  }

  drawQuads() {
    stroke("#ececda");
    fill(this.color);
    rect(this.x, this.y, this.width, this.height);

    if (measurements) {
      print("putting a measurement");
      fill("#303030");
      textFont("Arial", 12);
      textAlign(CENTER, TOP);
      text(str(this.width), this.x + this.width / 2, this.y); // width
      textAlign(LEFT, TOP);
      text(str(this.height), this.x, this.y + this.height / 2); // height
    }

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
  noLoop();

  connectHTML();
}

function generateAll() {
  resizeCanvas(PANEL_WIDTH, PANEL_HEIGHT);
  arrPoints = [];
  quadStart = null;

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
  for (qqPoint of arrPoints) {
    quadStart.growLeaves(qqPoint);
  }
}

function draw() {
  background(255);

  if (!measurements) {
    generateAll();
  }

  drawPoints();
  drawQuads();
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

function connectHTML() {
  let generateBtn = select("#generate");
  generateBtn.mousePressed(newComposition);

  let saveBtn = select("#save");
  saveBtn.mousePressed(saveComposition);
}

function newComposition() {
  let widthIpt = select("#width");
  let heightIpt = select("#height");
  let divisionsIpt = select("#divisions");
  let complexityIpt = select("#complexity");

  PANEL_WIDTH = widthIpt.value();
  PANEL_HEIGHT = heightIpt.value();
  DIVISIONS = divisionsIpt.value();
  MIN_WIDTH = PANEL_WIDTH / DIVISIONS;
  MIN_HEIGHT = PANEL_HEIGHT / DIVISIONS;
  print(MIN_WIDTH, MIN_HEIGHT);
  NUM_POINTS = complexityIpt.value();

  print("Generating a new composition!");
  measurements = false;
  redraw();
}

function saveComposition() {
  print("Saving the composition!");
  saveString = `quadpojagi-w${PANEL_WIDTH}h${PANEL_HEIGHT}d${DIVISIONS}c${NUM_POINTS}-${str(Date.now())}`;
  saveCanvas(saveString + ".png");

  print("Saving the composition with measurements!");
  measurements = true;
  redraw();
  saveCanvas(saveString + "-measurements.png");
}
