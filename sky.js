const $=id=>document.getElementById(id);
const forecasts=[
 ['Happy','Sun confetti','Let’s send a little sunshine somewhere else.','#79c9ff','#fff3cd','✦',
 ['Glow','Bottle the good bit','Name one tiny win from today. Give it a ridiculous newspaper headline.',30],
 ['Share','Pass the sunshine','Send a friend one specific thing you appreciate about them.',60],
 ['Dance','Make a solar flare','Put on your favourite song and invent an eight-count dance.',45]],
 ['Calm','Sea breeze','Plenty of room to slow down here.','#76dddd','#d7fff1','◌',
 ['Listen','Sound safari','Close your eyes and count three different sounds, near and far.',30],
 ['Draw','Cloud sketch','Find a cloud or shadow and trace its shape on paper.',60],
 ['Notice','Little details','Look closely at a leaf or your sleeve. Find three patterns.',45]],
 ['Tired','Moon mist','Let’s make the next step tiny.','#a6aff8','#e6deff','✧',
 ['Pause','Off duty','Put the screen down and rest your eyes for a moment.',30],
 ['Sip','Water stop','Take a few slow sips of water and set the glass within reach.',30],
 ['Simplify','Lighten the load','Pick one task you can leave for tomorrow and write it down.',60]],
 ['Stressed','Passing rain','One small thing at a time. I’ll hold the umbrella.','#88b3e2','#cfdefc','╱',
 ['Ground','Five blue things','Look around you and find five things that are blue.',45],
 ['Clear','Make a clearing','Clear one small patch of your desk. Stop after a minute.',60],
 ['Focus','One next step','Write down what’s on your mind and circle one thing you can do next.',60]],
 ['Curious','Meteor shower','Let’s go looking for a little wonder.','#8eafff','#ffdef1','☄',
 ['Orbit','Spin and explore','Spin the globe. Pick a place and imagine a breakfast you might eat there.',45],
 ['Invent','Gadget lab','Combine two nearby objects into one imaginary invention. Name it.',60],
 ['Ask','A pocket mystery','Write a question about something you see every day but never think about.',30]]
];
const stamp=new Date().toDateString(),key='pocketWeather22';
let log={},m=0,q=0,timer;
try{const obj=JSON.parse(localStorage.getItem(key));if(obj && typeof obj==='object'&&!Array.isArray(obj)) log=obj}catch{}
const id=()=>stamp+'/'+m+'/'+q;
function btn(s,fn){const b=document.createElement('button');b.textContent=s;b.onclick=fn;return b}
function paint(){
 const f=forecasts[m];
 $('moods').replaceChildren(...forecasts.map((x,i)=>{
 const b=btn(x[0],()=>{m=i;q=0;while(q<2&&log[id()])q++;paint()});b.setAttribute('aria-pressed',i===m);return b}));
 document.body.style.setProperty('--top',f[3]);document.body.style.setProperty('--low',f[4]);
 document.body.classList.toggle('rain',m===3);$('planet').style.filter=['none','hue-rotate(-16deg)','hue-rotate(28deg) brightness(.93)','saturate(.72)','hue-rotate(18deg)'][m];
 $('weather').textContent='Pip’s forecast: '+f[1];$('tip').textContent=f[2];
 $('dust').replaceChildren(...Array.from({length:55},(_,i)=>{
 let d=document.createElement('i');d.textContent=f[5];d.style.cssText='left:'+((i*37)%100)+'%;top:'+(m===3?-5:(i*i*17)%100)+'%;font-size:'+(9+i%13)+'px;animation-delay:-'+(i*.371)+'s';return d}));
 $('pins').replaceChildren(...f.slice(6).map((x,i)=>{
 const b=btn(x[0],()=>{q=i;choose()});const mark=document.createElement('em');mark.textContent=log[stamp+'/'+m+'/'+i]?'✓':'★';b.prepend(mark);return b}));
 const count=Object.keys(log).length;
 $('score').textContent=count;
 growWorld(count);
 document.querySelector('.hint').textContent=count===0?'Drag to spin · Earn a star to grow forests':
 count===1?'Forests grew! Next star: brighter seas':
 count===2?'Seas glowing! Next star: tiny cities':
 'Butterfly Effect · '+count+' stars · Drag to spin';
 choose()
}
function choose(){
 [...$('pins').children].forEach((b,i)=>b.setAttribute('aria-pressed',q===i));
 const x=forecasts[m][6+q];$('stage').textContent='SKY CHALLENGE 0'+(q+1)+' / 03   ·   '+x[3]+' SEC';
 $('title').textContent=x[1];$('task').textContent=x[2];$('start').textContent=log[id()]?'★  Star earned · View log':'Start challenge  →';
}
const dialog=$('modal'),inside=$('inside');
dialog.querySelector('button').onclick=()=>dialog.close();
dialog.onclose=()=>clearInterval(timer);
function show(title,copy){
 clearInterval(timer);inside.innerHTML='<img src="pip.svg" alt=""><h2></h2><p></p>';
 inside.querySelector('h2').textContent=title;inside.querySelector('p').textContent=copy;
 if(!dialog.open)dialog.showModal()
}
function action(s,fn){const b=btn(s,fn);b.className='primary';inside.append(b)}
function journal(){
 const keys=Object.keys(log);
 show('Your constellation',keys.length?keys.length+' stars collected on this device.':'Complete a challenge to light your first star.');
 let dots=keys.slice(-15).map((_,i)=>[23+i%5*61,30+Math.floor(i/5)*48+(i*19)%31]);
 inside.insertAdjacentHTML('beforeend','<svg viewBox="0 0 290 170" aria-label="Star map"><polyline fill="none" stroke="#708acd" stroke-dasharray="4 3" points="'+dots.join(' ')+'"/>'+dots.map(([x,y])=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="#ffdc62" font-size="23">★</text>').join('')+'</svg>');
 for(const k of keys.slice(-5).reverse()){const line=document.createElement('p');line.textContent=log[k];inside.append(line)}
 action('Back to the sky',()=>dialog.close())
}
$('journal').onclick=journal;
$('start').onclick=()=>{
 if(log[id()])return journal();
 const x=forecasts[m][6+q];show(x[1],x[2]);let end=Date.now()+x[3]*1000;
 const clock=document.createElement('div');clock.id='clock';inside.append(clock);
 function update(){const left=Math.max(0,Math.ceil((end-Date.now())/1000));clock.textContent=left?left+'s':'Time’s up!';if(!left)clearInterval(timer)}
 timer=setInterval(update,250);update();
 action('I did it!  ★',()=>{
 log[id()]=x[1]+' · '+stamp;let saved=true;
 try{localStorage.setItem(key,JSON.stringify(log))}catch{saved=false}
 paint();
 const reward=['','A butterfly arrived and forests sprouted across Earth!','The oceans turned bright turquoise!','Tiny cities appeared beside your forests!'][Object.keys(log).length] || 'Another star joined your constellation!';
 show('The Butterfly Effect',reward+(saved?'':' Storage is unavailable. This change lasts until reload.'));
 action('See my Earth',()=>dialog.close());
 inside.append(btn('See my constellation',journal));
 const next=[0,1,2].find(i=>!log[stamp+'/'+m+'/'+i]);
 if(next!==undefined)inside.append(btn('Next challenge',()=>{q=next;choose();dialog.close()}))
 })
};
paint();