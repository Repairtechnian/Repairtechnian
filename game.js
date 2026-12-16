// ===== RULES =====
const NAME={b:'Black',w:'White'};
const other=c=>c==='b'?'w':'b';
const inside=(r,c)=>r>=0&&r<8&&c>=0&&c<8;
function newGame(){
  const board=[...Array(8)].map((_,r)=>[...Array(8)].map((_,c)=>(r+c)%2===0?null:r<3?{c:'b',k:false}:r>4?{c:'w',k:false}:null));
  return {board,turn:'b',chain:null,quiet:0};
}
const DIRS=[[1,1],[1,-1],[-1,1],[-1,-1]];
function pieceMoves(s,r,c){
  const p=s.board[r][c],jumps=[],steps=[];
  for(const [dr,dc] of DIRS){
    const a=r+dr,b=c+dc;
    if(!inside(a,b))continue;
    const n=s.board[a][b];
    if(!n){if(p.k||dr===(p.c==='b'?1:-1))steps.push({from:[r,c],to:[a,b]});}
    else if(n.c!==p.c&&inside(a+dr,b+dc)&&!s.board[a+dr][b+dc])jumps.push({from:[r,c],to:[a+dr,b+dc],take:[a,b]});
  }
  return {jumps,steps};
}
function legalMoves(s){
  const jumps=[],steps=[];
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){
    const p=s.board[r][c];
    if(!p||p.c!==s.turn||(s.chain&&(s.chain[0]!==r||s.chain[1]!==c)))continue;
    const m=pieceMoves(s,r,c);jumps.push(...m.jumps);steps.push(...m.steps);
  }
  return jumps.length?jumps:s.chain?[]:steps;
}
function play(s,m){
  const n={...s,board:s.board.map(row=>row.slice())};
  const [r,c]=m.from,[a,b]=m.to,p={...n.board[r][c]},wasMan=!p.k;
  n.board[a][b]=p;n.board[r][c]=null;
  if(m.take)n.board[m.take[0]][m.take[1]]=null;
  n.quiet=(m.take||wasMan)?0:n.quiet+1;
  const crowned=wasMan&&a===(p.c==='b'?7:0);
  if(crowned)p.k=true;
  if(m.take&&!crowned&&pieceMoves(n,a,b).jumps.length){n.chain=[a,b];return n;}
  n.chain=null;n.turn=other(n.turn);
  return n;
}
function result(s){
  if(!legalMoves(s).length)return other(s.turn);
  return s.quiet>=80?'draw':null;
}
// ===== COMPUTER =====
function score(s,me){
  let v=0;
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){
    const p=s.board[r][c];
    if(!p)continue;
    const w=p.k?170:100+3*(p.c==='b'?r:7-r)+((c>1&&c<6)?2:0);
    v+=p.c===me?w:-w;
  }
  return v;
}
function search(s,depth,lo,hi,me){
  const end=result(s);
  if(end)return end==='draw'?0:end===me?10000+depth:-10000-depth;
  const moves=legalMoves(s);
  // never stop in the middle of an exchange
  if(depth<=0&&!moves[0].take)return score(s,me);
  const mine=s.turn===me;
  for(const m of moves){
    const n=play(s,m),v=search(n,n.chain?depth:depth-1,lo,hi,me);
    if(mine)lo=Math.max(lo,v);else hi=Math.min(hi,v);
    if(lo>=hi)break;
  }
  return mine?lo:hi;
}
function bestMove(s,depth){
  let best=-Infinity,picks=[];
  for(const m of legalMoves(s)){
    const n=play(s,m),v=search(n,n.chain?depth:depth-1,best-1,Infinity,s.turn);
    if(v>best){best=v;picks=[m];}else if(v===best)picks.push(m);
  }
  return picks[Math.random()*picks.length|0];
}
// ===== SCREEN =====
if(typeof document!=='undefined'){
  let state,history,sel,timer;
  const $=id=>document.getElementById(id);
  const cpuTurn=()=>$('mode').value==='cpu'&&state.turn==='w';
  const same=(x,y)=>x&&x[0]===y[0]&&x[1]===y[1];
  function draw(){
    const over=result(state),moves=over?[]:legalMoves(state);
    if(state.chain)sel=state.chain;
    const left={b:0,w:0};
    $('board').textContent='';
    for(let r=0;r<8;r++)for(let c=0;c<8;c++){
      const p=state.board[r][c],el=document.createElement('button');
      el.className='sq'+((r+c)%2?' d':'');
      el.setAttribute('aria-label',`Row ${r+1}, column ${c+1}${p?', '+NAME[p.c]+(p.k?' king':' piece'):''}`);
      if(p){left[p.c]++;const d=document.createElement('span');d.className='pc '+p.c;d.textContent=p.k?'♛':'';el.append(d);}
      if(!cpuTurn()&&moves.some(m=>same(m.from,[r,c])))el.classList.add('can');
      if(same(sel,[r,c]))el.classList.add('sel');
      if(!cpuTurn()&&sel&&moves.some(m=>same(sel,m.from)&&same(m.to,[r,c])))el.classList.add('to');
      el.onclick=()=>{if(!cpuTurn())tap(r,c,moves);};
      $('board').append(el);
    }
    $('count').textContent=`Black pieces: ${left.b}   |   White pieces: ${left.w}`;
    $('status').textContent=over==='draw'?"It's a draw.":over?`${NAME[over]} wins!`:state.chain?`${NAME[state.turn]}: keep jumping.`:`${NAME[state.turn]}'s turn${moves[0].take?' (you must capture)':''}`;
    $('undo').disabled=!history.length;
    $('lvl').hidden=$('mode').value!=='cpu';
    clearTimeout(timer);
    if(!over&&cpuTurn()){
      $('status').textContent='Computer is thinking...';
      timer=setTimeout(()=>{history.push(state);state=play(state,bestMove(state,+$('level').value));sel=null;draw();},600);
    }
  }
  function tap(r,c,moves){
    const m=moves.find(m=>same(sel,m.from)&&same(m.to,[r,c]));
    if(m){history.push(state);state=play(state,m);sel=null;}
    else if(moves.some(m=>same(m.from,[r,c])))sel=[r,c];
    draw();
  }
  $('undo').onclick=()=>{
    do{state=history.pop();}while($('mode').value==='cpu'&&state.turn==='w'&&history.length);
    sel=null;draw();
  };
  $('mode').onchange=$('level').onchange=()=>{sel=null;draw();};
  let armed=false;
  $('new').onclick=()=>{
    if(history.length&&!armed&&!result(state)){armed=true;$('new').textContent='Tap again to restart';setTimeout(()=>{armed=false;$('new').textContent='New game'},3000);return;}
    armed=false;$('new').textContent='New game';state=newGame();history=[];sel=null;draw();
  };
  state=newGame();history=[];sel=null;$('level').value='4';draw();
}
