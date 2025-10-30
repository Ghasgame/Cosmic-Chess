// ======== BOARD SETUP ========
const board = document.getElementById("board");
const keyDiv = document.getElementById("key");
const turnDiv = document.getElementById("turn");
let turn = "white";
let selected = null;

// ======== PIECES ========
const pieces = {
  P:{name:'Rocket', icon:'🚀', color:'white'},
  R:{name:'Station', icon:'🛰️', color:'white'},
  N:{name:'Comet', icon:'☄️', color:'white'},
  B:{name:'Satellite', icon:'🛸', color:'white'},
  Q:{name:'Galaxy', icon:'🌌', color:'white'},
  K:{name:'Planet', icon:'🪐', color:'white'},
  F:{name:'Laser Blade', icon:'⚡', color:'white'},
  D:{name:'Meteor', icon:'💫', color:'white'},
  S:{name:'Black Hole', icon:'🕳️', color:'white'},
  p:{name:'Rocket', icon:'🚀', color:'black'},
  r:{name:'Station', icon:'🛰️', color:'black'},
  n:{name:'Comet', icon:'☄️', color:'black'},
  b:{name:'Satellite', icon:'🛸', color:'black'},
  q:{name:'Galaxy', icon:'🌌', color:'black'},
  k:{name:'Planet', icon:'🪐', color:'black'},
  f:{name:'Laser Blade', icon:'⚡', color:'black'},
  d:{name:'Meteor', icon:'💫', color:'black'},
  s:{name:'Black Hole', icon:'🕳️', color:'black'},
};

// ======== STARTING BOARD ========
let boardState = [
  ['R','N','B','Q','K','B','D','F'],
  ['P','P','P','P','P','P','S','P'],
  ['','','','','','','',''],
  ['','','','','','','',''],
  ['','','','','','','',''],
  ['','','','','','','',''],
  ['p','p','p','p','p','p','s','p'],
  ['r','n','b','q','k','b','d','f']
];

// ======== DRAW BOARD ========
function drawBoard() {
  board.innerHTML = "";
  for(let r=0;r<8;r++){
    const row = board.insertRow();
    for(let c=0;c<8;c++){
      const cell = row.insertCell();
      cell.className = (r+c)%2===0?"white":"black";
      cell.textContent = boardState[r][c]?pieces[boardState[r][c]].icon:'';
      cell.dataset.r=r; cell.dataset.c=c;
      cell.onclick=()=>selectCell(r,c);
    }
  }
  turnDiv.textContent = `Turn: ${turn.charAt(0).toUpperCase() + turn.slice(1)}`;
}

// ======== MOVEMENT RULES ========
function getMoves(r,c){
  const piece = boardState[r][c]; if(!piece) return [];
  const color = pieces[piece].color; const moves=[];
  // Pawn
  if(piece==='P' && r+1<8 && !boardState[r+1][c]) moves.push([r+1,c]);
  if(piece==='p' && r-1>=0 && !boardState[r-1][c]) moves.push([r-1,c]);

  // L-shaped moves: N,D,n,d
  if(['N','D','n','d'].includes(piece)){
    const jumps=[[2,1],[2,-1],[-2,1],[-2,-1],[1,2],[1,-2],[-1,2],[-1,-2]];
    for(const [dr,dc] of jumps){
      const nr=r+dr,nc=c+dc;
      if(nr>=0&&nr<8&&nc>=0&&nc<8 && (!boardState[nr][nc] || pieces[boardState[nr][nc]].color!==color))
        moves.push([nr,nc]);
    }
  }

  // Straight/diagonal for R,B,Q,F
  const dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];
  for(const [dr,dc] of dirs){
    let nr=r+dr,nc=c+dc; let range=1;
    if(['R','B','Q','F','r','b','q','f'].includes(piece)) range=3;
    for(let i=0;i<range;i++){
      if(nr>=0&&nr<8&&nc>=0&&nc<8){
        if(!boardState[nr][nc]) moves.push([nr,nc]);
        else if(pieces[boardState[nr][nc]].color!==color){ moves.push([nr,nc]); break;}
        else break;
        nr+=dr; nc+=dc;
      }
    }
  }
  return moves;
}

// Highlight moves
function highlightMoves(r,c){
  drawBoard();
  const moves=getMoves(r,c);
  for(const [mr,mc] of moves) board.rows[mr].cells[mc].classList.add("highlight");
}

// Select cell
function selectCell(r,c){
  const piece=boardState[r][c];
  if(selected){
    const moves=getMoves(selected.r,selected.c);
    if(moves.some(m=>m[0]===r&&m[1]===c)){
      boardState[r][c]=boardState[selected.r][selected.c];
      boardState[selected.r][selected.c]='';
      turn=turn==='white'?'black':'white';
    }
    selected=null; drawBoard();
  } else if(piece && pieces[piece].color===turn){
    selected={r,c}; highlightMoves(r,c);
  }
}

// ======== DRAW PIECE KEY ========
function drawKey(){
  keyDiv.innerHTML='';
  const descriptions={
    P:"Rocket: Moves 1 square forward",
    R:"Station: Moves straight",
    N:"Comet: L-shape move",
    B:"Satellite: Moves diagonally",
    Q:"Galaxy: Straight or diagonal",
    K:"Planet: 1 square any direction",
    F:"Laser Blade: Jumps 1–3 squares",
    D:"Meteor: L-shape warp",
    S:"Black Hole: Pulls adjacent 1 square",
    p:"Rocket (Black)", r:"Station (Black)", n:"Comet (Black)", b:"Satellite (Black)",
    q:"Galaxy (Black)", k:"Planet (Black)", f:"Laser Blade (Black)", d:"Meteor (Black)", s:"Black Hole (Black)"
  };
  for(let key in pieces){
    const div=document.createElement("div");
    div.className="piece-key";
    div.innerHTML=`<span class='piece-icon'>${pieces[key].icon}</span><b>${key}:</b> ${descriptions[key] || pieces[key].name}`;
    keyDiv.appendChild(div);
  }
}

// ======== RESET BUTTON ========
document.getElementById('resetBtn').onclick=()=>{
  boardState=[
    ['R','N','B','Q','K','B','D','F'],
    ['P','P','P','P','P','P','S','P'],
    ['','','','','','','',''],
    ['','','','','','','',''],
    ['','','','','','','',''],
    ['','','','','','','',''],
    ['p','p','p','p','p','p','s','p'],
    ['r','n','b','q','k','b','d','f']
  ];
  turn='white'; selected=null;
  drawBoard(); drawKey();
}

// ======== STARFIELD BACKGROUND ========
function createStarfield(count = 100){
  const starfield = document.getElementById('starfield');
  for(let i=0;i<count;i++){
    const star = document.createElement('div');
    star.className = 'star';
    const size = Math.random()*3 + 1;
    star.style.width = star.style.height = size+'px';
    star.style.top = Math.random() * window.innerHeight + 'px';
    star.style.left = Math.random() * window.innerWidth + 'px';
    star.style.animationDuration = (Math.random()*3+2)+'s';
    starfield.appendChild(star);
  }
}

// Generate the stars initially
createStarfield();

// ======== TOGGLE STARS BUTTON ========
let starsOn = true;
document.getElementById('toggleStars').onclick = () => {
  const starfield = document.getElementById('starfield');
  if(starsOn){
    starfield.style.display = 'none';
    starsOn = false;
  } else {
    starfield.style.display = 'block';
    starsOn = true;
  }
}

// ======== INITIAL DRAW ========
drawBoard();
drawKey();
