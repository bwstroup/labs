/* Draws the parts of this kit that neither the source picture nor Playground gave us:
   the hips (13 and 14), the shirt without its loose hem lines (07b), and the hand seen from its heel side.
   Run from the repo root: node shared/rig/kits/bike-rider-flat/drawn-parts.js
   Needs @napi-rs/canvas (npm). Positions are kit units from the hip joint, or pixels of the forearm picture. */
const C=require('@napi-rs/canvas'),fs=require('fs');const S=__dirname+'/';
const save=(c,f)=>fs.writeFileSync(S+f,c.toBuffer('image/webp',92));
const NAVY='rgb(20,40,77)',INK='rgb(21,20,28)';
(async()=>{
 // ---- hips: kit units from the hip joint, 4 px a unit
 const k=4,B=[-70,-70,190,150];
 const mk=()=>{const c=C.createCanvas(B[2]*k,B[3]*k),g=c.getContext('2d');g.scale(k,k);g.translate(-B[0],-B[1]);g.lineJoin=g.lineCap='round';return[c,g]};
 const front=g=>{g.bezierCurveTo(78,-19,69,2,60,36)};
 const hem=g=>{g.moveTo(-27,-50.5);g.bezierCurveTo(-6,-38,22,-31,50,-30.8);g.bezierCurveTo(66,-30.6,78,-31,89.5,-32.5)};
 {const[c,g]=mk();g.fillStyle=NAVY;g.strokeStyle=INK;g.lineWidth=3.2;
  g.beginPath();hem(g);front(g);g.lineTo(0,45);g.closePath();g.fill();
  g.beginPath();g.moveTo(89.5,-32.5);front(g);g.stroke();save(c,'parts/13-hips.webp')}
 {const[c,g]=mk();
  // soft-edged fill that hides the thigh's round top, so leg and hips read as one pair of trousers
  const[c2,g2]=mk();g2.fillStyle=NAVY;
  g2.beginPath();g2.arc(0,0,46,0,7);g2.fill();
  g2.beginPath();hem(g2);g2.lineTo(86,-30);g2.bezierCurveTo(75.5,-18,67,2,58,34);g2.lineTo(40,38);g2.lineTo(-30,-30);g2.closePath();g2.fill();
  g.save();g.beginPath();hem(g);g.lineTo(120,-32);g.lineTo(120,80);g.lineTo(-70,80);g.lineTo(-70,-50.5);g.closePath();g.clip();
  g.setTransform(1,0,0,1,0,0);g.filter='blur(3px)';g.drawImage(c2,0,0);g.filter='none';g.drawImage(c2,0,0);g.restore();
  g.setTransform(k,0,0,k,-B[0]*k,-B[1]*k);
  g.strokeStyle=INK;g.lineWidth=3.2;g.beginPath();hem(g);g.stroke();save(c,'parts/14-hips-front.webp')}
 // ---- torso: same shirt, without the two loose line ends below the hem
 {const im=await C.loadImage(S+'parts/07-torso.webp');const c=C.createCanvas(im.width,im.height),g=c.getContext('2d');g.drawImage(im,0,0);
  g.globalCompositeOperation='destination-out';g.translate(39,222);g.beginPath();hem(g);g.lineTo(130,-34);g.lineTo(130,0);g.lineTo(-60,0);g.lineTo(-60,-50.5);g.closePath();g.fill();
  fs.writeFileSync(S+'parts/07-torso-b.webp',c.toBuffer('image/webp',100))}
 // ---- hand seen from the heel / little-finger side, sleeve kept from Playground
 for(const grip of [true,false]){const im=await C.loadImage(S+'playground/pg-forearm-hand-2.webp');const c=C.createCanvas(670,215),g=c.getContext('2d');g.lineJoin=g.lineCap='round';
  const SK='rgb(243,180,130)',SH='rgb(228,155,108)',OL='rgb(46,28,20)';
  // a finger is a round tube bent round the grip: drawn wide in outline colour, then narrower in skin
  const finger=(dx,dy,col)=>{const p=()=>{g.beginPath();g.moveTo(528+dx,66+dy);g.lineTo(556+dx,65+dy);g.bezierCurveTo(588+dx,65+dy,604+dx,84+dy,604+dx,110+dy);g.bezierCurveTo(604+dx,138+dy,588+dx,155+dy,562+dx,155+dy);g.lineTo(549+dx,154+dy)};
   g.strokeStyle=OL;g.lineWidth=50;p();g.stroke();g.strokeStyle=col;g.lineWidth=36;p();g.stroke()};
  finger(15,-14,SK);                 // the next two fingers, just showing behind
  const palm=()=>{g.beginPath();g.moveTo(440,60);
   g.bezierCurveTo(470,50,496,43,530,45);             // back of the hand
   g.lineTo(548,64);g.lineTo(546,120);
   g.bezierCurveTo(548,150,540,176,512,182);          // heel of the hand
   g.bezierCurveTo(486,184,462,172,440,156);g.closePath()};
  palm();g.fillStyle=SK;g.fill();
  g.save();palm();g.clip();g.fillStyle=SH;g.globalAlpha=.6;g.beginPath();g.moveTo(440,148);g.bezierCurveTo(476,172,516,172,532,140);g.lineTo(560,200);g.lineTo(440,200);g.fill();g.restore();
  g.strokeStyle=OL;g.lineWidth=9;palm();g.stroke();
  g.beginPath();g.arc(560,110,34,0,7);g.fillStyle=grip?'rgb(40,40,43)':SK;g.fill();g.lineWidth=8;g.stroke();   // end of the grip
  finger(0,0,SK);                                     // little finger, wrapped round it
  // the finger grows out of the back of the hand: no line between them at the top
  g.fillStyle=SK;g.beginPath();g.moveTo(490,52.5);g.lineTo(530,49.5);g.lineTo(545,49.5);g.lineTo(545,83.5);g.lineTo(528,84);g.lineTo(524,96);g.lineTo(490,96);g.closePath();g.fill();
  g.strokeStyle=OL;g.lineWidth=7;g.beginPath();g.moveTo(526,100);g.quadraticCurveTo(528,87.5,545,87.2);g.lineTo(556,87);g.stroke();
  g.strokeStyle=OL;g.lineWidth=8.5;g.beginPath();g.moveTo(480,50.5);g.quadraticCurveTo(505,45,530,45.3);g.stroke();
  g.lineWidth=5;g.beginPath();g.moveTo(608,100);g.lineTo(621,97);g.stroke();                             // finger joint
  // sleeve on top
  g.save();g.beginPath();g.moveTo(0,0);g.lineTo(452,0);g.lineTo(452,62);g.lineTo(468,63);g.quadraticCurveTo(476,112,466,162);g.lineTo(452,215);g.lineTo(0,215);g.closePath();g.clip();g.drawImage(im,0,0);g.restore();
  g.lineWidth=9;g.beginPath();g.moveTo(463,66);g.quadraticCurveTo(470,112,460,158);g.stroke();
  save(c,grip?'playground/hand-side-3.webp':'playground/hand-fist-3.webp')}
})();
