let targetX = 900;

function setup(){
  createCanvas(1920,1080);
}
function draw(){
  background(217, 247, 255);
  ellipse(targetX,100,100);
  targetX++
}
function mousePressed(){
  targetX = 0;
}