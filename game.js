const $=id=>document.getElementById(id);let ctx=$('c').getContext('2d');const d=$('d'),c=$('c'),key='honeybell7',crop=['Radish','Corn','Berry','Pumpkin'],days=[2,3,4,5],price=[14,26,39,58],cost=[4,7,10,15],names=['Pip','Mira','Sol'],seasons=['Bloom','Sun','Amber','Frost']
let s={day:1,g:48,e:24,x:7,y:4,seeds:[6,1,0,0],bag:Array(8).fill(0),farm:{},friends:[0,0,0],talk:[],gift:[],rocks:[],wood:[],level:0,hen:0,tools:0,well:0,rain:false},tool=0,px=180,py=108,t=0,fish=0,offline=false
const legacy=Object.keys(s);try{s=JSON.parse(localStorage.getItem(key))||s}catch{}
px=s.x*24+12;py=s.y*24+12
const items=crop.concat(['Trout','Copper','Timber','Egg']),values=price.concat([18,12,6,12]),season=()=>Math.floor((s.day-1)/7)%4,trees=[20,40,60,80,101,121,141,161,181,201,202,203,204,205,206,207,208,209,210,211,231,12,13,14,15,16,17,18,19,39,59,79,99,119,139,159],rocks=[53,54,55,73,74,75],folks=[],jobs=[[80,3,2],[210,6,5],[420,9,8]]
let buttons=[],hover=-1
function icon(i){
let rows=[
['001110011','111221112','122121112','112121212','122121212','112111212','110011100'],
['000010010','001121120','000112100','000030000','001333100','013333310','001331100','000110000'],
['001111100','012323210','123232321','011111110','012222210','013311210','011111110'],
['011111110','013222210','013111210','013222210','013111210','013222210','011111110'],
['000010000','000131000','001333100','013333310','111111111','012212210','012111210','011111110'],
['000011100','001110000','011100020','011100000','011110001','001111110','000111100'],
['000111000','000121000','011121110','012222210','011121110','000121000','000111000'],
['000010000','000121000','001222100','012222210','001222100','000121000','000010000'],
['000010000','000110000','001111111','011222221','001111111','000110000','000010000']][i]
return '<svg aria-hidden="true" viewBox="0 0 9 8" width="22" height="20" style="vertical-align:middle;margin-right:5px" shape-rendering="crispEdges">'+rows.flatMap((r,y)=>[...r].map((a,x)=>a==0?'':'<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+['','#57352b',i==1?'#75b75a':'#fff2a3',i==1?colors[tool]:'#ce5943'][a]+'"/>')).join('')+'</svg>'}

crop.push('Carrot','Pea','Melon','Tomato','Turnip','Grape','Chili','Starfruit')
days.push(2,2,5,3,2,4,3,6);cost.push(6,5,18,9,5,14,12,28)
items.push(...crop.slice(4),'Milk','Wool','Honey','Pearl','Crystal','Mushroom','Stew')
values.push(19,17,70,32,16,50,37,108,26,38,46,32,45,9,60)
const colors=['#ff5360','#ffcb44','#bf86fb','#fa8425','#ff7830','#94e05a','#64d996','#ff4848','#fff4e0','#9564ed','#db2245','#ffed52'],slot=i=>i<4?i:i+4,places=['Bell Farm','Clover Ranch','Pine Woods','Pearl Beach','Cottage','Echo Caves'],animals=['Hen','Cow','Sheep','Bees'],product=[7,16,17,18],pens=[84,94,184,194],fees=[70,140,220,300],maxHP=()=>24+s.house*8,locationName=()=>places[s.zone]+(s.zone==5?' '+s.floor:'')
function migrate(){
s={xp:[0,0,0,0,0],promotions:[],crate:Array(items.length).fill(0),batch:{},made:{},built:{},tilled:{},compost:0,forecast:false,receipt:null,music:45,effects:65,memories:{},minute:360,job:-1,done:[],festDay:0,stamps:[],picked:[],orders:0,zone:0,house:0,hp:24,pet:[],stock:[s.hen,0,0,0],spouse:-1,date:-1,clear:0,floor:1,enemies:[],gather:[],grown:{},charm:0,...s}
while(s.friends.length<10)s.friends.push(0);while(s.seeds.length<12)s.seeds.push(0)
while(s.bag.length<items.length)s.bag.push(0)
}
migrate()
function progress(){return 'Cottage '+s.house+'/3 · Cave '+s.clear+'/6 · Harvests '+Object.keys(s.grown).length+'/12 · Animals '+s.stock.filter(Boolean).length+'/4 · '+(s.spouse<0?'Single':'Married to '+names[s.spouse])}
function seeds(){menu('Seed pouch','Choose a seed, then click soil or press E to plant nearby.',[...crop.map((v,i)=>[v+' ×'+s.seeds[i]+' · '+days[i]+' nights · sells for '+sale(slot(i)),()=>choose(i)]),['Market',market]])}
const tips=['Plant on brown soil. Click again to water. Sparkles mean harvest time.','Click a pen to adopt animals or care for them.','Click pines for timber, mushrooms for food or the arch to enter the caves.','Gather pearls on the sand or click the waves to fish.','Click the bed to sleep, the table to improve your home or the stove to cook.','Click a monster to approach and strike. Enemies move after you. Clear the floor to descend.']
let route=[],target=null,held=[],face=[0,1],mode=0,camX=0,camY=0,moving=false,swing=-1000,fx=null,mouse=null,action='',lastTime=0,zoom=1
const zones=[0,1,6,2,3,7,8,9,10],out=z=>zones.includes(z),outside=()=>out(s.zone),ox=z=>out(z)?zones.indexOf(z)%3*20:0,oy=z=>out(z)?Math.floor(zones.indexOf(z)/3)*12:0,wx=()=>s.x+ox(s.zone),wy=()=>s.y+oy(s.zone),dirs=[[0,1],[1,0],[0,-1],[-1,0]],keys={w:2,a:3,s:0,d:1,arrowup:2,arrowleft:3,arrowdown:0,arrowright:1}
for(let k of [99,119,139,210,211,231,20,60,101,141,161,203,204,207,208,12,14,15,18,39,79,159])trees.splice(trees.indexOf(k),1)
let tap=null;function stopWalk(){route=[];target=null;held=[];tap=null}
function snap(){stopWalk();px=wx()*24+12;py=wy()*24+12;camX=px;camY=py;mouse=null}
function go(i){sound('door');s.zone=i;[s.x,s.y]=[[3,4],[9,6],[16,5],[9,5],[9,7],[2,6]][i];if(i==5&&!s.enemies.length&&s.floor>s.clear)spawn();snap();update(tips[i])}
places.push('Linden Town','Lantern Harbor','Sunrise Orchard','Reed Marsh','Opal Ridge')
tips.push('Visit the stores, find the quest board and meet the neighbors.','Catch trout or trade pearls by the wharf.','Gather ripe fruit under the golden trees.','Look for mushrooms between the ponds.','Collect copper and crystals near the cliffs.')
const directions=['Ranch →  Woods ↓','Town →  Beach ↓','Orchard ↓  Farm ↑','Harbor →  Ranch ↑','Exit ↓','Clear the floor','Ranch ←  Harbor ↓','Town ↑  Ridge ↓','Woods ↑  Marsh →','Orchard ←  Ridge →','Harbor ↑  Marsh ←']
const residents=[...names,'Nell','Bram','Iris','Jun','Tess','Rowan','Lumi'],shopNames=['Seeds','Bakery','Workshop','Outfitter','Quest board','Fountain','Fishery','Pearl exchange','Festival','Townhouse'],houses=[[6,2,3,0],[6,7,3,1],[6,12,3,2],[6,17,3,3],[6,2,10,9],[6,17,10,9],[7,4,3,6],[7,14,3,7]],gatherings=[[8,3,3,2],[8,7,4,2],[8,13,2,11],[8,16,7,2],[8,5,9,11],[9,3,3,21],[9,8,9,21],[9,14,5,21],[9,17,8,21],[10,3,3,5],[10,10,4,20],[10,16,2,5],[10,6,9,5],[10,14,9,20]]
const festivals=['Petal Fair','Sunboat Day','Cider Market','Starfall Eve'],fairDay=()=>[3,7].includes((s.day-1)%7+1),party=()=>fairDay()&&s.minute>=720&&s.minute<1260,fairName=()=>festivals[season()],booths=[[45,8],[50,9],[54,8]]
let people=[],routing=false,lastMap=-500,period=-1
function feature(z,x,y){
let h=houses.find(([a,b,c])=>a==z&&Math.abs(x-b)<=1&&y<=c&&y>c-3)
if(h)return [shopNames[h[3]],true]
if(z==6){
if(x==6&&y==6)return ['Quest board',true]
if(x==10&&y==6)return [party()?'Festival':'Fountain',true]
if(party()&&booths.some(([a,b])=>x+40===a&&y===b))return ['Stamp booth',true]}
if(z==7&&y>=7&&x<16&&!(x>=5&&x<=7&&y<11))return ['Fish',true]
if(z==9&&((x-6)**2+(y-4)**2<7||(x-14)**2+(y-8)**2<5))return ['Fish',true]
let g=gatherings.find(([a,b,c])=>z==a&&x==b&&y==c)
if(g&&!s.picked.includes(z*240+y*20+x))return ['Gather '+items[g[3]],true]
}
const stops=[
[[6,4],[9,3],[42,4],[44,7],[44,10]],
[[32,17],[44,16],[26,18],[48,7],[40,9]],
[[15,6],[52,4],[52,16],[52,7],[55,10]],
[[47,5],[47,4],[29,6],[47,7],[42,7]],
[[54,5],[57,4],[57,18],[53,7],[59,9]],
[[54,16],[54,17],[46,5],[49,7],[57,7]]]
const rooms=['Greenbud Seeds','Hearth Bakery','Copper & Pine','Ridge Outfitters','Rose House','Bluebird House','The Silver Fin','Pearl Exchange','Clover Market']
const door=z=>z==4?[3,4]:z==19?[9,3]:[ox(houses[z-11][0])+houses[z-11][1],oy(houses[z-11][0])+houses[z-11][2]+1]
const homeRoom=z=>z==15||z==16
rooms.forEach((title,i)=>{places.push(title);directions.push('Exit ↓');tips.push(i==4||i==5?'Browse the shelves, visit the hearth or chat with a resident.':'Approach the counter to trade. Click the displays to inspect them.')})
function enterRoom(z){
sound('door');s.zone=z;s.x=9;s.y=10;face=[0,-1];snap();update(tips[z])}
function leaveRoom(){
let [x,y]=door(s.zone);s.zone=zones[Math.floor(x/20)+3*Math.floor(y/12)];s.x=x%20;s.y=y%12;face=[0,1];sound('door');snap();update(tips[s.zone])}
function roomTile(z,x,y){
if(y==11&&x>=8&&x<=11)return 'Exit'
if(y==2&&x>1&&x<6)return 'Bookshelf'
if(y>=2&&y<=4&&x>=15&&x<=17)return homeRoom(z)?'Guest bed':'Display'
if(y>=3&&y<=5&&x>=2&&x<=4)return homeRoom(z)?'Fireplace':'Display'
if(x>=7&&x<=12&&y==5)return homeRoom(z)?'Tea table':'Counter'
if((x==3||x==16)&&y==8)return 'Display'
return ''}
function roomUse(a){
let i=s.zone-11
if(a.name==='Exit')return leaveRoom()
if(a.name==='Counter')return i==8?market():visit({name:shopNames[houses[i][3]]})
if(a.name==='Guest bed')return sleepMenu()
if(a.name==='Tea table'||a.name==='Fireplace')return menu('Tea by the fire','A pot of apple tea rests beside the guest book. Tea restores 5 energy once a day.',[['Pour a cup',()=>{if(s.tea===s.day)return update('The pot is empty for today.');s.tea=s.day;s.e=Math.min(24+s.tools*8,s.e+5);update('Apple tea · +5 energy');sound('reward')}],['Guest book',social]])
let notes=['A packet marked “First frost” has a sketch of a starfruit on the back.','A floury note reads “Leave the last loaf on the sill for the night crew.”','Tiny pencil marks on the wall record the height of every apprentice.','A canvas pack holds a hand-drawn map of all six cave floors.','Pressed roses fill a book of recipes. One page is signed by Nell and Pip.','A chipped blue teacup holds a collection of brass buttons from fishing coats.','A tide chart marks the best spot for trout just beyond the pier.','A chipped pearl sits in a velvet box beside a perfect one. Neither is for sale.','Handwritten prices go back to the first week the farm opened.']
menu(places[s.zone],notes[i],[[homeRoom(s.zone)?'Find a neighbor':'Visit counter',()=>homeRoom(s.zone)?social():walk(9,5,true)]])}
function paintRoom(z){
let i=z-11,accent=['#51844c','#b85650','#426e70','#694d84','#ba546b','#416fac','#297f91','#986da1','#c1883b'][i],home=homeRoom(z)
R(0,0,480,288,'#472c31')
for(let y=2;y<12;y++)for(let x=0;x<21;x++){let u=x*24-y%2*12,v=y*24;R(u,v,23,23,['#b56b46','#c77f4e','#bd7649'][(x*3+y+x*y)%3]);R(u+3,v+6,14,1,'#96502d66');R(u+8,v+15,12,1,'#ffdaa63b')}
for(let x=0;x<480;x+=16){R(x,0,15,48,accent);R(x+1,1,1,45,'#ffffff33')}
R(0,44,480,5,ink);R(0,0,480,6,ink)
for(let x of [0,462]){R(x,0,18,288,ink);R(x+3,0,12,288,'#774432')}
for(let x of [47,188,258,372]){R(x,9,42,37,ink);R(x+3,11,36,32,s.minute>1110?'#414570':'#8bddde');R(x+20,10,2,35,milk);R(x,25,40,2,milk);R(x-2,42,46,4,'#efb270')}
R(135,139,211,102,ink);R(138,141,205,96,accent);for(let n of [0,6]){for(let x of [144+n,336-n])R(x,148+n,2,82-2*n,gold);for(let y of [148+n,228-n])R(144+n,y,194-2*n,2,gold)}
for(let x=171;x<330;x+=27)for(let j=-5;j<=5;j++)R(x-Math.abs(j),190+j,2*Math.abs(j)+1,1,'#ffffff38')
function shelf(x,y,w){R(x,y,w,39,ink);for(let j=0;j<2;j++){R(x+3,y+2+j*18,w-6,15,'#784236');for(let k=5;k<w-7;k+=7){let h=7+(k+i*3+j)%7;R(x+k,y+17+j*18-h,6,h,colors[(i+k+j)%12]);R(x+k,y+15+j*18,6,1,milk)}}}
shelf(46,31,94)
function wares(x,y){
if(i==0||home){R(x-6,y-4,12,10,'#9b4938');R(x-8,y-6,16,4,'#de7749');for(let j of [-1,1])oval(x+j*4,y-10,5,4,'#4d913e');oval(x,y-15,4,4,i===0?gold:'#ffa4b8')}
else if(i==1){oval(x,y,10,6,'#965037');oval(x,y-2,9,5,'#ffbd5b');for(let j=-4;j<=4;j+=4)R(x+j,y-5,2,5,milk)}
else if(i==2||i==3){R(x-2,y-10,4,18,'#744435');R(x-9,y-12,18,6,'#38434f');R(x-8,y-11,16,3,'#b3c2cb');if(i==3)R(x-6,y-6,12,12,accent)}
else if(i==6){oval(x,y,9,5,'#7cdce2');R(x-11,y-5,4,10,'#38a2b9');R(x+5,y-2,2,2,ink)}
else if(i==7){oval(x,y,8,8,'#9c83d1');oval(x,y-2,7,6,'#ffdafa');R(x-4,y-6,3,3,'white')}
else {oval(x,y,8,7,'#e85641');R(x,y-10,4,4,'#65a83e')}}
for(let x of [84,396]){R(x-15,191,30,21,ink);R(x-13,193,26,15,'#814933');wares(x,192)}
if(home){
R(359,52,74,69,ink);R(362,54,68,63,milk);R(362,71,68,44,accent);R(365,75,62,3,gold)
R(48,70,72,68,ink);R(52,73,64,62,'#907372');R(62,86,44,46,ink);for(let j=-2;j<=2;j++){let h=17+8*Math.sin(t/185+j);oval(84+j*6,126-h/2,6,Math.floor(h/2),j%2?gold:'#ff7842')}label(85,79,'HEARTH')
}else{for(let x of [46,358]){R(x,87,78,37,ink);R(x+3,90,72,26,'#e7b16e');for(let j=0;j<3;j++)wares(x+14+j*24,98)}}
R(166,117,148,32,ink);R(169,120,142,26,'#8b4330');R(169,120,142,14,'#ffcb82');for(let x of [183,207,276,298])wares(x,122)
label(240,144,home?'TEA':'TRADE')
label(240,22,places[z].toUpperCase())
R(0,265,480,23,ink);R(192,263,96,25,'#f7c58c');label(240,279,'EXIT')
}

let ac,melody,foley,nextNote=0,beatIndex=0,song='',lastFoot=0
function unlock(){
paused=false;if(!window.AudioContext)return
if(!ac){ac=new window.AudioContext();melody=ac.createGain();foley=ac.createGain();melody.connect(ac.destination);foley.connect(ac.destination);volumes()}
if(ac.state==='suspended')ac.resume().catch(()=>{})}
function volumes(){if(!ac)return;melody.gain.setTargetAtTime((s.music/100)**2*(d.open?.55:1),ac.currentTime,.04);foley.gain.setTargetAtTime((s.effects/100)**2,ac.currentTime,.02)}
document.onpointerdown=unlock
function audioPanel(){
unlock()
menu('Cove radio','Music changes indoors, at night, at festivals and in caves. Move either slider to zero to mute it.<p>Music<input aria-label="Music volume" type=range min=0 max=100 value="'+s.music+'" oninput="adjustAudio(0,this.value)"></p>Effects<input aria-label="Effect volume" type=range min=0 max=100 value="'+s.effects+'" oninput="adjustAudio(1,this.value)" onchange="sound(\'reward\')">',[['Play a chime',()=>sound('reward')]])}
function adjustAudio(i,v){s[i?'effects':'music']=+v;save();volumes()}
function note(bus,n,when,len,level,wave='sine',bend=0){
let osc=ac.createOscillator(),g=ac.createGain(),hz=440*2**((n-69)/12)
osc.type=wave;osc.frequency.setValueAtTime(hz,when);if(bend)osc.frequency.exponentialRampToValueAtTime(hz*2**(bend/12),when+len)
g.gain.setValueAtTime(.0001,when);g.gain.linearRampToValueAtTime(level,when+Math.min(.025,len*.16));g.gain.exponentialRampToValueAtTime(.0001,when+len)
osc.connect(g);g.connect(bus);osc.start(when);osc.stop(when+len+.01)}
function sound(id){
if(!ac||!s.effects||ac.state!='running'||paused)return
let now=ac.currentTime
if(id=='step'){if(now-lastFoot<.13)return;lastFoot=now;note(foley,outside()?56:61,now,.08,.115,'triangle',-12);return note(foley,76+Math.random()*5,now,.033,.047,'triangle',-22)}
let notes={menu:[76,81],reward:[67,71,74,79],door:[45,54,60],fish:[67,55,74],work:[51,39],water:[80,75,83,74],hit:[41,36],heart:[72,76,79,84],talk:[64,67]}[id]||[68]
notes.forEach((v,i)=>note(foley,v,now+i*(id=='menu'?.035:.075),id=='menu'?.1:.32,.105,id=='hit'||id=='work'?'triangle':'sine',id=='water'||id=='fish'?-6:0))}
const songs={
meadow:[.29,[48,53,45,55],[76,79,81,0,79,76,72,0,77,81,84,81,79,76,74,0]],
hearth:[.34,[53,48,50,55],[69,72,76,72,67,0,64,67,65,69,72,74,71,67,62,0]],
moon:[.46,[45,41,48,43],[72,0,76,0,69,0,65,67,64,0,72,0,71,67,0,0]],
cave:[.38,[38,34,41,36],[62,0,0,65,60,0,58,0,57,0,60,0,55,0,0,0]],
fair:[.21,[48,55,53,55],[72,76,79,84,83,79,74,79,81,77,72,77,74,76,79,71]],
story:[.36,[50,55,48,45],[65,69,74,76,74,71,67,0,64,67,72,76,81,76,72,0]]}
function scoreTick(){
if(!ac||ac.state!=='running'||!s.music||document.hidden||paused)return
let next=d.open&&$('film')?'story':s.zone==5?'cave':!outside()?'hearth':party()?'fair':s.minute>=1110?'moon':'meadow'
if(next!==song){song=next;beatIndex=0;nextNote=ac.currentTime}
let [pace,bass,lead]=songs[song]
if(nextNote<ac.currentTime)nextNote=ac.currentTime
while(nextNote<ac.currentTime+.14){
volumes();let j=beatIndex%16,b=bass[Math.floor(j/4)]
if(j%4===0)note(melody,b-12,nextNote,pace*5,.17,'triangle')
note(melody,b+[0,7,12,7][j%4],nextNote,pace*2.5,.085)
if(lead[j])note(melody,lead[j]+(beatIndex%32>=16?-12:0),nextNote,pace*2.25,.14)
nextNote+=pace;beatIndex++}}

function phase(){return party()?3:s.minute>=1200?4:s.minute>=1020?3:s.minute>=780?2:s.minute>=480?1:0}
let arrival=-999
// Each pair names the last tile in one region and the first in the next.
const passages=[[19,6,20,6],[39,6,40,6],[19,17,20,17],[39,17,40,17],[19,30,20,30],[39,30,40,30],[11,11,11,12],[29,11,29,12],[50,11,50,12],[11,23,11,24],[58,23,58,24],[29,23,29,24]]
const sector=(x,y)=>zones[Math.floor(x/20)+3*Math.floor(y/12)]
function linked(x,y,X,Y){
if(sector(x,y)===sector(X,Y))return true
return passages.some(([a,b,c,d],i)=>(i!==11||s.built[0])&&((a===x&&b===y&&c===X&&d===Y)||(c===x&&d===y&&a===X&&b===Y)))}
function exits(z){
let list=[]
for(let [a,b,c,d] of passages){
if(sector(c,d)===z)[a,b,c,d]=[c,d,a,b]
if(sector(a,b)!==z||!linked(a,b,c,d))continue
let dx=c-a,dy=d-b,to=sector(c,d),title=(dx>0?'→ ':dx<0?'← ':dy>0?'↓ ':'↑ ')+destinations[zones.indexOf(to)][0]
list.push({to,title,X:c,Y:d,dx,dy,u:a%20*24+12+dx*35,v:b%12*24+12+dy*26})}
return list}
let borderImage,borderKey
function surround(z,w,h){
let key=[z,w,h,season(),s.built[0]].join('/')
if(key!==borderKey){
let original=ctx
borderImage=document.createElement('canvas');borderImage.width=w+4;borderImage.height=h+4
try{ctx=borderImage.getContext('2d');ctx.translate(Math.ceil((w-480)/2)+1,Math.ceil((h-288)/2)+1);forestBorder(z,w,h)}finally{ctx=original}
borderKey=key}
ctx.drawImage(borderImage,-Math.ceil((w-480)/2)-1,-Math.ceil((h-288)/2)-1)
}
function forestBorder(z,w,h){outskirts(z,w,h)}
function signs(z){
for(let {u,v,title,dx,dy} of exits(z)){
let x=u-dx*13,y=v+3,w=title.length*6+10
R(x-w/2-2,y-12,w+4,18,'#392736');R(x-w/2-1,y-11,w+2,15,'#ffcf79');label(x,y,title)
}}
let reliefSheet
function overview(canvas,big){
if(!big&&c.width>0){
let g=canvas.getContext('2d'),x=ox(s.zone)*24-left,y=oy(s.zone)*24-topY
g.imageSmoothingEnabled=true;g.drawImage(c,x,y,480,288,0,0,300,180)
function dot(u,v,r,col){let a=Math.floor((u-ox(s.zone)+.5)*15),b=Math.floor((v-oy(s.zone)+.5)*15);g.fillStyle='#331e30';g.fillRect(a-r-2,b-r-2,2*r+4,2*r+4);g.fillStyle=col;g.fillRect(a-r,b-r,2*r,2*r)}
people.forEach((p,i)=>{if(!p.room&&sector(Math.round(p.x),Math.round(p.y))===s.zone)dot(p.x,p.y,5,jobsBoard[s.job]?.[0]===i?'#ff6347':gold)})
dot(wx(),wy(),8,'#68f5ff');return}

let g=canvas.getContext('2d'),W=canvas.width,H=canvas.height
g.fillStyle='#193c38';g.fillRect(0,0,W,H)
if(!reliefSheet){reliefSheet=document.createElement('canvas');reliefSheet.width=720;reliefSheet.height=432}
baseMap(reliefSheet,true)
g.imageSmoothingEnabled=false
for(let [a,b,c,d] of passages)if(linked(a,b,c,d)){let x=Math.floor(a/20)*240+120,y=Math.floor(b/12)*144+72;g.fillStyle='#f4c476';g.fillRect(x-3,y-3,6+(c-a)*240,6+(d-b)*144)}
for(let z of zones){
let x=ox(z)*12,y=oy(z)*12
g.fillStyle=z===s.zone?'#ffcf60':'#a6b999';g.fillRect(x+18,y+2,204,140)
g.drawImage(reliefSheet,x,y,240,144,x+20,y+4,200,112)
g.fillStyle=z===s.zone?'#ffcf60':'#294e42';g.fillRect(x+20,y+116,200,24)
g.fillStyle=z===s.zone?'#382d30':'#fff4cd';g.font='bold 16px Georgia';g.textAlign='center';g.fillText(places[z],x+120,y+133)}
}

function pathTo(p,[X,Y]){
let start=Math.round(p.y)*60+Math.round(p.x),end=Y*60+X,q=[start],prev=new Map([[start,-1]]),path=[]
routing=true
for(let i=0;i<q.length&&!prev.has(end);i++){
let n=q[i];for(let [u,v] of dirs){let x=n%60+u,y=Math.floor(n/60)+v,k=y*60+x;if(prev.has(k)||!linked(n%60,Math.floor(n/60),x,y))continue;let a=tile(x,y);if(a&&!a.block&&clearOfStalls(x,y)&&!(x>=3&&x<=10&&y>=5&&y<=9)){prev.set(k,n);q.push(k)}}}
routing=false
if(prev.has(end))for(let n=end;n!=start;n=prev.get(n))path.push([n%60,Math.floor(n/60)])
return path.reverse()}
stops.push([[29,6],[42,4],[11,30],[45,6],[44,10]],[[24,17],[57,4],[16,17],[53,6],[55,10]],[[11,30],[9,3],[48,5],[48,8],[42,7]],[[50,17],[54,16],[57,30],[51,8],[57,7]])
const shirts=['#ff8973','#87d9ca','#ffd16e','#e689aa','#ef8946','#99abec','#a9d367','#c188ff','#ff7654','#71dbea'],hair=['#a4312d','#473554','#85462d','#fff3c7','#563434','#6f51a2','#224e49','#d85745','#402d27','#d3d4ed']
const workplace=[11,17,13,12,14,18,19,14,19,18]
const visible=p=>p.room===(outside()?0:s.zone)
function insidePath(z,x,y,X,Y){
let q=[[Math.round(x),Math.round(y),[]]],seen=new Set()
for(let [a,b,path] of q){
if(a==X&&b==Y)return path
let id=b*20+a;if(seen.has(id))continue;seen.add(id)
for(let [u,v] of dirs){let i=a+u,j=b+v;if(i>0&&i<19&&j>=2&&j<=10&&!roomTile(z,i,j)&&!seen.has(j*20+i))q.push([i,j,path.concat([[i,j]])])}}
return []}
const plaza=[[43,7],[47,9],[52,5],[47,5],[55,6],[53,10],[44,5],[51,10],[48,6],[52,7]]
function clearOfStalls(x,y){return !party()||!booths.some(([a,b])=>x===a&&y===b-1)}
function destination(i){
if(period===3)return [0,...plaza[i]]
if(period===1)return [workplace[i],i==7||i==8||i==9?11:8,4]
if(period===4&&s.spouse===i)return [4,6,7];if(period===4)return [i%2?16:15,5+Math.floor(i/2)*2,7]
return [0,...stops[i][period]]}
function sendTo(p,z,x,y){
let road=[],pos={x:p.x,y:p.y}
if(p.room&&p.room!==z){road.push(...insidePath(p.room,p.x,p.y,9,10));let [u,v]=door(p.room);road.push([u,v,0]);pos={x:u,y:v}}
if(z===0)road.push(...pathTo(pos,[x,y]))
else if(z===p.room)road.push(...insidePath(z,p.x,p.y,x,y))
else{road.push(...pathTo(pos,door(z)),[9,10,z],...insidePath(z,9,10,x,y))}
p.path=road}
function resetPeople(){
period=phase()
people=residents.map((_,i)=>{let [room,x,y]=destination(i);return {x,y,room,path:[],dir:[0,1],rest:0}})
}
function moveNeighbors(dt){
if(period!==phase()){period=phase();people.forEach((p,i)=>{p.rest=0;p.delay=i*85;sendTo(p,...destination(i))})}
people.forEach((p,i)=>{
if(p.delay>0){p.delay-=dt;return}
if(!p.path.length){
if(visible(p)&&Math.round(p.x)===wx()&&Math.round(p.y)===wy()){
for(let [u,v] of dirs){
let x=wx()+u,y=wy()+v,a=tile(x,y)
if(a&&!a.block&&a.npc<0&&!(a.z===0&&a.x>=3&&a.x<=10&&a.y>=5&&a.y<=9)&&(!outside()||clearOfStalls(x,y))){
p.path=[[x,y]];p.rest=s.minute+4;return}}
}
if(!p.rest){p.rest=s.minute+5+i%6;return}
if(s.minute<p.rest)return
p.rest=0
let [z,x,y]=destination(i),opts=dirs.slice(i%4).concat(dirs.slice(0,i%4))
if(Math.abs(p.x-x)+Math.abs(p.y-y)>.2){if(!visible(p)||wx()!=x||wy()!=y)sendTo(p,z,x,y);return}
for(let j=0;j<4;j++){let [u,v]=opts[(j+Math.floor(s.minute/10))%4],a=x+u,b=y+v
if(people.some((q,j)=>j!==i&&q.room===z&&((Math.round(q.x)===a&&Math.round(q.y)===b)||(destination(j)[1]===a&&destination(j)[2]===b)||(q.path.at(-1)?.[0]===a&&q.path.at(-1)?.[1]===b))))continue
if(visible(p)&&a===wx()&&b===wy())continue
if(!z&&(!clearOfStalls(a,b)||a>=3&&a<=10&&b>=5&&b<=9))continue
if(z? a>=2&&a<18&&b>=(z==4?6:3)&&b<=9&&!roomTile(z,a,b):isOpen(a,b)){p.path=[[a,b]];break}}
return}
let [x,y,z]=p.path[0]
if(people.some(q=>q!==p&&q.room===(z??p.room)&&Math.abs(q.x-x)+Math.abs(q.y-y)<.8&&q.path.length&&q.path[0][0]!==Math.round(p.x))&&(p.wait=(p.wait||0)+dt)<600)return
p.wait=0
if(z!==undefined){p.room=z;p.x=x;p.y=y;p.path.shift();return}
let dx=x-p.x,dy=y-p.y,n=Math.hypot(dx,dy),speed=dt*.0026
p.dir=[Math.sign(dx),Math.sign(dy)]
if(n<=speed){p.x=x;p.y=y;p.path.shift();if(!p.path.length)p.dir=[0,1]}else{p.x+=dx/n*speed;p.y+=dy/n*speed}})}
function isOpen(x,y){routing=true;let a=tile(x,y);routing=false;return a&&!a.block}
function followNPC(i){
let p=people[i]
if(!visible(p)){
if(s.zone>=11){leaveRoom();return followNPC(i)}
if(s.zone==4){go(0);return followNPC(i)}
if(!outside())return update('Leave the caves to find a resident.')
let [x,y]=door(p.room);walk(x,y-1,true);if(target)target.meeting=i;update(residents[i]+' is in '+places[p.room]+'.');return}
let x=Math.round(p.x),y=Math.round(p.y)
if(Math.abs(p.x-wx())+Math.abs(p.y-wy())<=1.55)return converse(i);walk(x,y,true)
if(target){target.npc=i;target.name=residents[i]}
}
function converse(i){if(jobsBoard[s.job]?.[0]===i)return delivery();friend(i)}

function tick(dt){
if(d.open||document.hidden||paused)return
let old=Math.floor(s.minute)
s.minute+=dt/480
if(s.minute>=1440){s.minute=1439;stopWalk();night(true);return}
if(Math.floor(s.minute)!=old){clockUI();if(Math.floor(s.minute)%10==0)save();if(old==719&&party())update(fairName()+' is open in Linden Town!')}
moveNeighbors(dt)}
function clockUI(){
$('time').textContent=String(Math.floor(s.minute/60)).padStart(2,'0')+':'+String(Math.floor(s.minute%60)).padStart(2,'0')
let job=jobsBoard[s.job]
$('task').textContent=[party()?fairName()+' · '+s.stamps.length+'/3 stamps':fairDay()&&s.minute<720?fairName()+' at noon':'',job?residents[job[0]]+' · '+items[job[1]]+' '+Math.min(job[2],s.bag[job[1]])+'/'+job[2]:''].filter(Boolean).join('   /   ')}
const jobsBoard=[[0,6,2,45,'Repair the seed shelves'],[3,0,3,90,'Radish soup for the inn'],[1,4,2,85,'Stock the fish stall'],[4,5,4,110,'A new harbor railing'],[5,19,2,115,'Pearls for the parade'],[2,20,2,155,'Light the old lanterns'],[3,7,3,95,'A breakfast for six'],[0,2,3,165,'Berry preserves'],[4,17,2,180,'Winter blankets']]
function quests(){
let a=[],j=jobsBoard[s.job]
if(j)a.push(['Track '+residents[j[0]],()=>track(j[0])],['Cancel request',()=>{s.job=-1;update('Request returned to the board.');quests()}])
else jobsBoard.forEach(([i,id,n,g,title],index)=>{if(!s.done.includes(index))a.push([title+' · '+n+' '+items[id]+' · '+g+' coins',()=>{s.job=index;update('Deliver to '+residents[i]+'. Press Q to track.');quests()}])})
let today=(s.day-1)%7+1
menu('Town requests',s.done.length+' / '+jobsBoard.length+' complete · '+fairName()+' on days 3 and 7 of '+seasons[season()]+' from noon to 21:00. Today is day '+today+'.<p>'+(j?j[4]+' · Bring '+j[2]+' '+items[j[1]]+' to '+residents[j[0]]+' for '+j[3]+' coins. You have '+s.bag[j[1]]+'.':s.done.length==jobsBoard.length?'The town thanks you for completing every request!':'Choose a delivery. Requests have no deadline.')+'</p>',[['Resident directory',social],['Community projects',projects],['Festival calendar',festival],...a])}
function track(i){followNPC(i)}
function delivery(){
let [i,id,n,g,title]=jobsBoard[s.job]
menu(residents[i]+' · '+title,'Deliver '+n+' '+items[id]+' for '+g+' coins. You have '+s.bag[id]+'.',[[s.bag[id]>=n?'Hand over goods':'Still gathering',()=>{if(s.bag[id]<n)return update('Gather more '+items[id]);s.bag[id]-=n;s.g+=g;s.done.push(s.job);s.job=-1;if(i<3)s.friends[i]=Math.min(10,s.friends[i]+1);update('Delivery complete! +'+g+' coins.')}],...(i<3?[['Chat instead',()=>friend(i)]]:[])])}
function festival(at=false){
let a=[],complete=s.festDay===s.day
if(at&&party()&&!complete&&s.stamps.length===3)a.push(['Claim prize',()=>{s.festDay=s.day;s.g+=150;s.seeds[season()+8]+=5;update('Festival prize · 150 coins and five '+crop[season()+8]+' seeds!')}])
if(outside()&&!at)a.push(['Walk to the fountain',()=>walk(50,6,true)])
if(fairDay()&&s.minute<720)a.push(['Wait until noon',()=>{s.minute=720;update('The fair has begun!') }])
menu(fairName(),['A shower of petals','Paper sails','Apple lanterns','Snow stars'][season()]+' in Linden Town. Every season on days 3 and 7, 12:00–21:00.<p>'+(complete?'Prize collected today.':party()?'Visit the three striped booths south of the fountain, then collect your prize at the fountain. Stamps '+s.stamps.length+'/3.':'The fair is currently closed.')+'</p>',a)}
function shop(title,offers){
menu(title,s.g+' coins · Prices per bundle',offers.map(([label,cost,fn])=>[label+' · '+cost+' coins',()=>{if(s.g<cost)return update('Need '+cost+' coins.');s.g-=cost;fn();update('Purchased '+label);shop(title,offers)}]))}
function visit(a){
let n=a.name
if(n=='Fish')return cast()
if(n.startsWith('Gather')){let g=gatherings.find(([z,x,y])=>z==a.z&&x==a.x&&y==a.y),id=a.z*240+a.k;if(!s.picked.includes(id)&&spend()){s.picked.push(id);earn([20,5].includes(g[3])?3:2);s.bag[g[3]]++;update('Gathered '+items[g[3]])}return}
if(n=='Quest board')return quests()
if(['Festival','Fountain'].includes(n))return festival(true)
if(n=='Stamp booth'){if(!party())return;if(!s.stamps.includes(a.k)){s.stamps.push(a.k);sound('reward')}return update(s.stamps.length===3?'All stamps collected! Return to the fountain.':'Festival stamps · '+s.stamps.length+'/3')}
if(n=='Townhouse')return menu('Linden Lane','Neighbors work from 08:00, run errands at 13:00 and gather at 17:00 before heading home at 20:00.',residents.map((v,i)=>['Find '+v,()=>track(i)]))
if(s.minute<420||s.minute>=1200)return menu(n,'Opening hours · 07:00–20:00',s.minute<420?[['Wait for opening',()=>{s.minute=420;update('Shops are open.');visit(a)}]]:[])
if(n=='Seeds')return market()
if(n=='Bakery')return shop(n,[['Hot stew',32,()=>s.bag[22]++],['Three eggs',29,()=>s.bag[7]+=3],['Milk',22,()=>s.bag[16]++]])
if(n=='Workshop')return menu(n,'Home improvements and building supplies.',[['Improve cottage',upgrade],['Buy materials',()=>shop(n,[['Five timber',45,()=>s.bag[6]+=5],['Three copper',50,()=>s.bag[5]+=3]])]])
if(n=='Outfitter')return menu(n,'Expedition supplies and crystal upgrades.',[['Upgrade power',charm],['Buy supplies',()=>shop(n,[['Two crystals',110,()=>s.bag[20]+=2],['Three stews',95,()=>s.bag[22]+=3]])]])
let id=n=='Fishery'?4:19,price=id==4?30:48
menu(n,'We pay '+price+' coins per '+items[id]+'. You have '+s.bag[id]+'.',[['Sell one',()=>{if(!s.bag[id])return update('Bring a '+items[id]);s.bag[id]--;s.g+=price;update('Sold for '+price+' coins.')} ]])}
const terrain=['#92bb59','#86b451','#387955','#edca86','#b77748','#514869','#b4bd68','#e4b874','#becc60','#6b9e75','#9a9589']
function townPaint(z,r){
meadow(z)
if(z==6){cobbles()
for(let x of [7,111,228,351,463])oak(x,68,x,season())
fenceLine(5,163,5);fenceLine(404,170,5);for(let x of [25,66,396,452]){R(x,187,29,10,ink);R(x+2,188,25,7,'#a96134');for(let j=0;j<6;j++){R(x+j*5,181,3,7,'#3a8141');R(x+j*5,179,4,4,j%2?'#ffc348':'#ea6077')}}
oval(252,159,21,12,'#866344');oval(252,155,20,11,'#fff1c6');oval(252,154,17,8,'#419fb1');R(248,134,8,20,milk);oval(252,136,10,5,'#987052');oval(252,133,11,4,'#f5d897')
for(let i=0;i<12;i++){let j=(t/80+i*3)%12;R(251+(i%2?1:-1)*j,133-3*j+.36*j*j,2,3,'#96eeff')}
R(153,140,5,27,ink);label(156,148,'QUESTS')
if(party()){
for(let i=0;i<24;i++){let y=106+Math.sin(i/23*Math.PI)*8;R(i*20,y,21,1,ink);for(let j=0;j<7;j++)R(i*20+j,y+j,14-2*j,1,[gold,'#ed6355','#73e2ca'][i%3])}
for(let [x,y] of booths){x=(x-40)*24+12;y=y*24+12;R(x-16,y-14,32,24,ink);R(x-14,y-11,28,11,'#a05a38');R(x-16,y,32,7,gold);for(let i=0;i<6;i++)R(x-18+6*i,y-18,6,10,i%2?milk:['#ea6082','#219baf','#bc5532','#8a7ae2'][season()]);label(x,y+4,s.stamps.includes(Math.floor(y/24)*20+Math.floor(x/24))?'OK':'STAMP')}
for(let i=0;i<52;i++)R((i*109+t/71)%480,(i*53+t/35)%288,2,3,[gold,milk,'#ff8591'][i%3])}}
if(z==7){trail(252,-10,252,128);trail(0,132,438,132);trail(444,132,444,300)
seaside(384);dock(120,164,72)
for(let i=0;i<2;i++){let x=56+i*230+Math.sin(t/2200)*17,y=220+Math.sin(i+t/550)*3;oval(x,y,24,6,ink);R(x-19,y,38,4,'#bb6738');R(x,y-35,2,34,ink);for(let j=0;j<25;j++)R(x+2,y-34+j,j,1,i?milk:'#ff9560')}}
if(z>=8){if(z===9){for(let [x,y,X,Y] of [[-5,156,84,156],[84,156,84,180],[84,180,228,180],[228,180,228,156],[228,156,300,156],[300,156,300,108],[300,108,396,108],[396,108,396,156],[396,156,484,156]])trail(x,y,X,Y)}else trail(z===8?276:-5,156,z===10?444:484,156);if(z!=9)trail(z==8?276:444,-5,z==8?276:444,156)
if(z===10)for(let x of [13,34,48,158,175,194,218,340,366])stone(x,9+x%18,13+x%12,x)
if(z===8)for(let x of [18,43,148,308,339,458])oak(x,6+x%23,x,season())
if(z===9)for(let x of [14,42,168,369,398])pine(x,6+x%18,x)
if(z==9){fen(156,108,1);fen(348,204,2)}
for(let [a,b,c,id] of gatherings)if(a==z&&!s.picked.includes(z*240+c*20+b)){let x=b*24+12,y=c*24+12
if(z==8){oak(x,y,b,season());for(let i=0;i<5;i++){oval(x-10+i*5,y-17-i%2*7,3,3,id==2?'#e64457':gold);R(x-11+i*5,y-19-i%2*7,2,2,milk)}}
else if(z==9)sprite(x,y,['..111..','.11211.','1121111','..222..','..222..'],[ink,'#ff6d49',milk])
else {stone(x,y+7,12,x);sprite(x,y-4,['..1..','..12.','.112.','21121','.222.'],[ink,id==20?'#a2fbff':'#ffb371',id==20?'#846add':'#bb5c41'])}
R(x+8,y-14+Math.sin(t/280)*2,5,1,milk);R(x+10,y-16+Math.sin(t/280)*2,1,5,milk)}}
for(let [a,b,c,id] of houses)if(a==z){let x=b*24+12,y=c*24+22;house(x-32,y,64,id%2===0,['SEEDS','BAKERY','WORKSHOP','GEAR','','','FISH','PEARLS','','HOME'][id]);if(id==1)for(let j=0;j<4;j++)oval(x-21+Math.sin(j+t/900)*3,y-54-(j*5+t/125)%18,3,3,'#ffffff77')}
}
function showPeople(){
let sprites=people.map((p,i)=>({p,i,x:p.x*24+12,y:p.y*24+12})).filter(o=>visible(o.p)&&(!outside()||sector(Math.floor(o.x/24),Math.floor(o.y/24))===s.zone))
let hoverNPC=mouse&&!d.open?point(mouse)?.npc:-1
let hero={i:-1,x:px,y:py}
let cast=[...sprites,hero].sort((a,b)=>a.y-b.y)
for(let {p,i,x,y} of cast)if(i===-1)human(x,y,'#e85535',gold);else human(x,y,shirts[i],hair[i],p)
let occupied=cast.map(o=>[o.x-10,o.y-22,o.x+10,o.y+10])
if(outside()){
occupied.push([1090,120,1138,171],[1178,115,1246,174])
if(party())for(let [x,y] of booths)occupied.push([x*24-9,y*24-7,x*24+33,y*24+25])
}
let priority=o=>o.i===hoverNPC?-500:jobsBoard[s.job]?.[0]===o.i?-200:Math.hypot(o.x-px,o.y-py)
for(let o of sprites.sort((a,b)=>priority(a)-priority(b))){
if(priority(o)>59)continue
let name=(jobsBoard[s.job]?.[0]===o.i?'! ':'')+residents[o.i],half=name.length*3+6
for(let delta of [-28,23]){
let x=Math.round(o.x),y=Math.round(o.y+delta)
if(y<topY+12||y>topY+c.height-6||x<left+half||x>left+c.width-half)continue
if(occupied.some(([a,b,u,v])=>x+half>=a&&x-half<=u&&y+5>=b&&y-11<=v))continue
label(x,y,name);occupied.push([x-half,y-11,x+half,y+5]);break}
}}
function lighting(w,h){evening(w,h)}
const destinations=[['Farm',4,4],['Ranch',29,6],['Town',49,6],['Woods',10,16],['Beach',29,17],['Harbor',50,17],['Orchard',11,30],['Marsh',29,30],['Ridge',57,30],['Caves',16,17]]
function drawMap(canvas,big){if(outside())return overview(canvas,big);baseMap(canvas,big)}
function baseMap(canvas,big){
let g=canvas.getContext('2d'),u=canvas.width/(outside()?60:20),v=canvas.height/(outside()?36:12)
function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(x*u,y*v,w*u,h*v)}
function dot(x,y,c,n=1){box(x+.5-n*.5,y+.5-n*.5,n,n,'#36283a');box(x+.68-n*.5,y+.68-n*.5,n-.36,n-.36,c)}
for(let z of outside()?zones:[s.zone])box(ox(z),oy(z),20,12,terrain[z]||'#c58a5a')
if(outside()){
for(let [x,y,w,h] of [[2,4,14,1],[11,4,1,27],[11,6,34,1],[44,5,12,5],[50,10,1,8],[29,6,1,12],[11,17,48,1],[58,17,1,14],[11,30,13,1],[23,30,1,2],[23,31,7,1],[29,30,4,1],[32,28,1,3],[32,28,5,1],[36,28,1,3],[36,30,23,1]])box(x,y,w,h,'#e9bd78')
box(3,5,8,5,'#ab6940')
if(s.built[0])box(29,19,1,12,'#e9bd78')
for(let [x,y] of [[3,2],[9,1],[17,4],[17,14],...houses.map(([a,b,c])=>[ox(a)+b,oy(a)+c-1])])box(x-1,y-1,3,2,'#993f37')
if(big)relief(canvas);else if(s.built[0])box(29,19,1,5,'#fcdc85');for(let a of route)box(a.X,a.Y,.6,.6,'#fff4c1')
people.forEach((p,i)=>!p.room&&dot(p.x,p.y,jobsBoard[s.job]?.[0]==i?'#ff5533':'#ffda42',jobsBoard[s.job]?.[0]==i?1.8:1.1))
if(party())dot(50,6,'#ff6ce1',2)
if(!big){g.strokeStyle='#fff9cd';g.lineWidth=1;g.strokeRect(left/24*u,topY/24*v,c.width/24*u,c.height/24*v)}
}else if(s.zone>=11){for(let y=0;y<12;y++)for(let x=0;x<20;x++)if(roomTile(s.zone,x,y))box(x,y,1,1,y==11?'#fbe36b':'#67382f');people.forEach(p=>{if(visible(p))dot(p.x,p.y,gold)})}else if(s.zone==5){for(let e of s.enemies)dot(e.x,e.y,'#ff5544')}else{box(1,2,4,4,'#68aac5');box(8,3,4,2,'#74402a');box(15,2,3,3,'#e59050');box(8,10,4,2,'#ffdb87')}
dot(wx(),wy(),'#fff',1.8);dot(wx(),wy(),'#1fd8fe',1.1)}
const skillsList=['Cultivation','Angling','Gathering','Mining','Caving'],levels=[0,4,10,18,30,46]
function rank(i){return levels.filter(n=>n<=s.xp[i]).length-1}
function earn(i,n=1){let before=rank(i);s.xp[i]+=n;if(rank(i)>before){s.promotions.push(skillsList[i]+' '+rank(i));sound('heart')}}
function skillBook(){
let perks=['+2 coins per crop sold per rank','+4 coins per trout and a wider catch zone per rank','+2 coins per timber, mushroom or pearl per rank','+3 coins per copper or crystal per rank','+1 attack power per rank']
menu('Field skills',skillsList.map((v,i)=>{let r=rank(i);return '<section class="skill"><b>'+v+' · '+r+'/5</b><span>'+s.xp[i]+(r<5?' / '+levels[r+1]:'')+' XP</span><progress max="'+(levels[r+1]||46)+'" value="'+s.xp[i]+'"></progress>'+perks[i]+'</section>'}).join('')+'<p>Harvest crops, land fish, gather resources, mine ore and defeat cave creatures to improve each skill.</p>')}
const builds=[
['Tidewalk','Open a walking route from Pearl Beach across the water to Reed Marsh.',[[6,6],[5,3],[19,1]]],
['Hill tram','Ride between Bell Farm, Linden Town and Opal Ridge.',[[6,9],[5,6],[20,2]]],
['Seed library','Receive two free seeds of the featured crop every morning.',[[0,2],[1,2],[2,1],[7,1]]]]
function needs(req){return req.map(([id,n])=>items[id]+' '+Math.min(n,s.bag[id])+'/'+n).join(' · ')}
function useGoods(req){if(!req.every(([id,n])=>s.bag[id]>=n)){update('Still needed · '+needs(req));return false}for(let [id,n] of req)s.bag[id]-=n;return true}
function projects(){menu('Cove projects','Contribute a complete set from your bag to improve the valley. Projects stay unlocked.',[...builds.map(([v,desc,req],i)=>[v+(s.built[i]?' · Complete':' · '+needs(req)),()=>menu(v,desc+'<p>'+needs(req)+'</p>',s.built[i]?[['Projects',projects]]:[['Contribute set',()=>{if(!useGoods(req))return;s.built[i]=true;update(v+' restored!');sound('reward');menu(v+' restored',desc,[['View map',atlas]])}],['Projects',projects]])]),['Bell tower · '+s.level+'/3',tower]])}
const recipes=[
['Compost',[[21,1],[6,1]],'The next seed starts one night ahead.',0,0],
['Creel',[[6,3],[5,1]],'Brings one trout to your bag each morning.',1,1],
['Fruit press',[[6,5],[5,2]],'Process one berry or grape per day for double its price.',0,1],
['Smokehouse',[[6,6],[5,3]],'Smoke one trout per day for double its price.',3,1],
['Trail kitchen',[[21,1],[7,1]],'Pack a stew for your next expedition.',2,1]]
function craft(){let a=[]
recipes.forEach(([v,req,desc,k,n],i)=>{
if(s.made[i]&&i>0&&i<4){
if(i===1||s.batch[i]){a.push([v+' · '+(i===1?'Fishing':'Working'),()=>menu(v,desc,[['Workshop',craft]])]);return}
for(let id of i==2?[2,13]:[4])a.push([v+' · Process '+items[id]+' ×1 → '+(sale(id)*2)+' coins',()=>{if(!useGoods([[id,1]]))return;s.batch[i]={name:(i===2?'Juice · ':'Smoked ')+items[id],value:sale(id)*2};update('Processing until morning.');craft()}]);return}
a.push([v+' · '+(rank(k)<n?skillsList[k]+' rank '+n:needs(req)),()=>menu(v,desc+'<p>'+needs(req)+'</p>',[[rank(k)<n?'View skills':'Craft now',()=>{if(rank(k)<n)return skillBook();if(!useGoods(req))return;if(i===0)s.compost++;else if(i===4)s.bag[22]++;else s.made[i]=true;update('Crafted '+v);sound('reward');craft()}],['Workshop',craft]])])})
menu('Workshop','Compost ready · '+s.compost+'. Machines work overnight and send proceeds to your account.',a)}
function quote(i){return Math.ceil(sale(i)*1.15)}
function ship(id,n){if(n<1||n>s.bag[id])return;s.bag[id]-=n;s.crate[id]+=n;update('Packed '+n+' '+items[id]+' for morning pickup.');sound('work')}
function manifest(){
let rows=s.crate.flatMap((v,i)=>v?[{name:items[i]+' ×'+v,value:v*quote(i)}]:[])
return rows.concat(Object.values(s.batch))}
function pending(){return manifest().reduce((a,b)=>a+b.value,0)}
function shipping(){
let a=[]
s.crate.forEach((n,i)=>{if(n)a.push(['Return '+items[i]+' ×'+n+' to bag',()=>{s.crate[i]=0;s.bag[i]+=n;update('Unpacked '+items[i]);shipping()}])})
s.bag.forEach((n,i)=>{if(n)for(let c of new Set([n,1]))a.push(['Ship '+items[i]+' ×'+c+' · '+quote(i)*c+' coins',()=>{ship(i,c);shipping()}])})
menu('Shipping chest','Tomorrow’s payout · <b>'+pending()+' coins</b><p>Earn 15% extra for overnight sales, rounded up per item. Unpack goods any time before sleep. Prices include today’s skill and season bonuses.</p>'+(a.length?'':'Harvest, gather or fish to fill your bag.'),a)}
function forecast(){return s.forecast?'Rain':'Clear'}
function report(){
let r=s.receipt
if(!r)return update('Your first report arrives after sleep.')
menu('Day '+r.day+' · Earnings',r.rows.map(row=>'<div class="ledger"><span>'+row.name+'</span><b>'+row.value+'</b></div>').join('')+'<div class="ledger total"><b>Overnight sales</b><b>+'+r.sum+' coins</b></div><p>'+ (r.skills.length?'Skill gains · '+r.skills.join(', ')+'<br>':'')+r.ready+' ready to harvest · '+r.dry+' missed watering<br>New day · '+(s.rain?'Rain watered the fields':'Clear skies')+'</p>',[['Start the day',()=>update(tips[s.zone])],['Open planner',planner]])}
function planner(){
let ready=0,dry=0;for(let a of Object.values(s.farm)){if(a.age>=days[a.i])ready++;else if(!a.w)dry++}
let n=(s.day-1)%7+1
menu('Farm planner','<div class="week">'+Array.from({length:7},(_,i)=>'<div class="'+(n===i+1?'today':'')+'">'+(i+1)+'<br>'+([2,6].includes(i)?'★':'·')+'</div>').join('')+'</div><p>'+seasons[season()]+' · Year '+(1+Math.floor((s.day-1)/28))+' · '+fairName()+' on ★ days, noon–21:00.<br>Tomorrow · '+forecast()+'　 Featured crop · '+crop[season()]+'</p><div class="ledger">'+ready+' mature　 '+dry+' dry　 '+pending()+' coins due</div>',[['Pack overnight sales',shipping],['View projects',projects],...(s.receipt?[['Last earnings',report]]:[]),['Quest board',quests],['Rest or advance time',sleepMenu],['Controls and save files',journal]])}
function night(show=false){
let rows=manifest(),sum=pending(),dry=Object.values(s.farm).filter(a=>!a.w&&a.age<days[a.i]).length
s.receipt={day:s.day,rows,sum,dry,skills:s.promotions.slice(),ready:0}
s.g+=sum;s.crate.fill(0);s.batch={};s.promotions=[]
sound('reward');s.day++;s.minute=360;s.picked=[];s.stamps=[];dawn();resetPeople()
s.rain=s.forecast;s.forecast=Math.random()<.23;s.e=24+8*s.tools;s.rocks=[];s.wood=[];s.gift=[];s.talk=[]
if(s.built[2])s.seeds[season()]+=2
if(s.made[1])s.bag[4]++
for(let a of Object.values(s.farm)){if(a.w)a.age++;if(a.age>=days[a.i])s.receipt.ready++;a.w=!!(s.rain||s.well)}
update('Morning · +'+sum+' coins · '+s.receipt.ready+' crops ready.')
if(show)report()}
const tabs=['Plan','Bag','Skills','Craft','Projects','People','Map','Quests'],pages=[planner,inventory,skillBook,craft,projects,social,atlas,quests]
function book(i){if(d.open)d.close();pages[i]()}
function tabNav(title){
let i=['Farm planner','Backpack','Field skills','Workshop','Cove projects','Neighbors','Cove map','Town requests'].indexOf(title)
if(i<0)return ''
return '<div class="booktabs">'+tabs.map((v,j)=>'<button class="'+(i==j?'chosen':'')+'" onclick="book('+j+')">'+v+'</button>').join('')+'</div>'}
function hud(){
$('stage').className=outside()?'land':''
if(outside()&&!$('portrait').painted){
let old=ctx,oldFace=face,oldT=t;face=[0,1];t=350
try{ctx=$('portrait').getContext('2d');R(0,0,28,28,'#549997');R(0,16,28,12,'#9ecb85');human(14,22,'#e85535',gold);$('portrait').painted=true}finally{ctx=old;face=oldFace;t=oldT}}

let max=24+8*s.tools
$('stats').innerHTML='<b>'+seasons[season()]+' '+((s.day-1)%7+1)+' · '+(s.rain?'Rain':'Sun')+'</b><span class="money">◈ '+s.g+'</span><span class="gauge" title="Energy"><i style="width:'+100*s.e/max+'%"></i><em>⚡ '+s.e+'/'+max+'</em></span><span class="gauge life" title="Health"><i style="width:'+100*s.hp/maxHP()+'%"></i><em>♥ '+s.hp+'/'+maxHP()+'</em></span>'+(offline?' Save unavailable':'')
let dry=Object.values(s.farm).filter(a=>!a.w&&a.age<days[a.i]).length,ready=Object.values(s.farm).filter(a=>a.age>=days[a.i]).length
$('guide').textContent=locationName()+'  ·  '+(s.zone===0?ready+' ripe  /  '+dry+' dry':outside()?exits(s.zone).map(g=>g.title).join('  '):directions[s.zone]);clockUI()}
function cycle(delta){
if(s.zone===5||d.open)return
let seq=[0,1,2,3,4,5,6],next=seq[(seq.indexOf(mode)+delta+seq.length)%seq.length]
if(next===1)choose(tool);else selectMode(next)}
function till(a){if(s.tilled[a.k])return update('Soil ready. Choose seeds to plant.');if(!spend())return;s.tilled[a.k]=true;earn(0);sound('work');update('Prepared soil · This plot starts one night ahead.')}
function tram(){if(!s.built[1])return projects()
menu('Hill tram','Choose a stop. A ride takes 15 minutes.',[['Bell Farm',0,7,4],['Linden Town',6,9,6],['Opal Ridge',10,17,6]].map(([v,z,x,y])=>[v,()=>{if(s.minute>=1425)return update('Last tram has left.');s.minute+=15;s.zone=z;s.x=x;s.y=y;snap();sound('door');update('Arrived at '+v)}]))}
function landmark(z,x,y){
if(z===0&&y===3&&x===5)return 'Shipping chest'
if(z===0&&y===3&&x===6)return 'Workshop'
if((z==0&&x==12&&y==3)||(z==6&&x==19&&y==5)||(z==10&&x==18&&y==5))return 'Hill tram'
if(z===3&&x===9&&y===6&&!s.built[0])return 'Repair tidewalk'
if(z===6&&x===13&&y===5)return 'Cove projects'
return ''}
function landmarks(z){
if(z==0){
R(121,77,22,14,ink);R(123,78,18,11,'#c87537');R(120,74,24,7,ink);R(121,75,22,4,'#ffb34f');R(130,79,4,6,gold);R(125,86,14,1,'#87412c')
R(147,75,4,15,ink);R(162,75,4,15,ink);R(145,72,23,8,ink);R(146,73,21,4,'#e9a769');R(148,69,7,4,'#8194a3');R(151,64,2,7,ink);label(150,55,'SHIP · CRAFT')
for(let k in s.tilled){let u=k%20*24,v=Math.floor(k/20)*24;for(let j=0;j<3;j++){R(u+3,v+5+j*6,18,3,'#814229');R(u+4,v+4+j*6,15,1,'#f0a760')}}
}
if(z==3){
if(s.built[0]){for(let i=0;i<20;i++){R(214,166+i*6,28,6,ink);R(215,166+i*6,26,5,'#c28c54');R(216,166+i*6,20,1,'#f8ca82')}
for(let x of [212,240])for(let j=0;j<5;j++){R(x,165+j*26,5,13,ink);R(x,165+j*26,5,3,gold)}}
else{R(225,148,5,19,ink);label(228,146,'REPAIR')}}
if(z===9&&s.built[0])trail(228,-10,228,156)
if(z===6){R(320,124,7,17,ink);label(324,121,'PROJECTS')}
if([0,6,10].includes(z)){
let x=z===0?300:z===6?468:444,y=z===0?84:132
R(x-9,y-13,18,19,ink);R(x-7,y-11,14,11,s.built[1]?'#2d9187':'#98654d');R(x-5,y-9,10,5,s.built[1]?milk:'#c89761');R(x-10,y-15,20,3,gold);R(x-8,y+6,4,3,ink);R(x+4,y+6,4,3,ink)
}}
function atlas(){
let routes=outside()?destinations.concat([['Shipping',5,3],['Projects',53,5],['Board',46,6],['Tram',12,3]]).map(([name,x,y],i)=>[name,()=>walk(x,y,i>=10)]):[['Leave '+places[s.zone],()=>s.zone>=11?leaveRoom():go(s.zone==4?0:2)]]
menu('Cove map','<div class="mapnote">Blue · you　 Gold · neighbors　 Red · delivery　 <b id="mapNote">Pick a route</b></div><canvas id="bigmap" width="720" height="432"></canvas>',routes)
d.className='chart';let map=$('bigmap');drawMap(map,true)
function coords(e){let b=map.getBoundingClientRect();if(outside()){let u=(e.clientX-b.left)/b.width*720,v=(e.clientY-b.top)/b.height*432,i=Math.floor(u/240),j=Math.floor(v/144);if(u%240<20||u%240>=220||v%144<4||v%144>=140)return [-1,-1];if(v%144>=116)return destinations[i+j*3].slice(1);return [20*i+Math.floor((u%240-20)/10),12*j+Math.floor((v%144-4)*12/112)]}return [Math.floor((e.clientX-b.left)/b.width*(outside()?60:20)),Math.floor((e.clientY-b.top)/b.height*(outside()?36:12))]}
map.onmousemove=e=>{let [x,y]=coords(e),a=tile(x,y);if(a)$('mapNote').textContent=places[a.z]+(a.name?' · '+a.name:'')}
map.onclick=e=>{let [x,y]=coords(e);if(x<0)return;d.close();walk(x,y,true)}}
function relief(canvas){
let old=ctx;ctx=canvas.getContext('2d')
try{
for(let i=0;i<600;i++){let x=i*157%720,y=i*97%432;R(x,y,4,2,i%2?'#ffffff25':'#29431a17')}

for(let y=0;y<36;y++)for(let x=0;x<60;x++){
let a=tile(x,y),u=x*12+6,v=y*12+6
if(a.name==='Fish'){R(u-6,v-6,12,12,'#408da6');R(u-4,v-2,6,1,'#87dbd8')}
if(a.name.startsWith('Chop')||a.z===8&&a.name.startsWith('Gather')){
R(u-1,v,3,6,ink);oval(u,v-2,6,6,'#235946');oval(u-1,v-4,4,4,a.z===8?'#ed903e':'#72ab47')}
if(a.name.startsWith('Mine')||a.z===10&&a.name.startsWith('Gather')){oval(u,v,6,4,'#4e495c');oval(u-1,v-2,4,3,'#a0a0a0')}}
for(let [x,y] of [[3,2],[9,1],...houses.map(([a,b,c])=>[ox(a)+b,oy(a)+c-1])]){
let u=x*12+6,v=y*12+6;R(u-13,v-5,26,16,ink);R(u-11,v-4,22,13,'#ffd491');R(u-3,v,6,10,ink)
for(let j=0;j<8;j++)R(u-8-j,v-12+j,16+2*j,2,j%2?'#ae472b':'#f28a48')}
for(let [x,y] of pens.map(p=>[p%20+20,Math.floor(p/20)])){R(x*12-36,y*12-12,84,36,'#915631');R(x*12-34,y*12-10,80,32,'#cbda73')}
for(let j=0;j<5;j++)for(let i=0;i<8;i++)R(37+i*12,61+j*12,10,10,s.farm[103+j*20+i]?'#88ca4b':'#b96f45')
oval(206,174,17,12,'#736a76');oval(206,177,10,8,ink)
for(let j=0;j<5;j++)R(351,230+j*11,8,8,s.built[0]?gold:'#9ec9cf')
for(let [x,y] of [[12,3],[59,5],[58,29]]){R(x*12,y*12,11,11,ink);R(x*12+2,y*12+2,7,7,s.built[1]?gold:'#ad806a')}
ctx.font='bold 12px Georgia';ctx.fillStyle=milk;ctx.textAlign='center';ctx.fillText('Caves',206,181)
}finally{ctx=old}}


function tile(X,Y){
if(X<0||Y<0||X>=((routing||outside())?60:20)||Y>=((routing||outside())?36:12))return null
let z=(routing||outside())?zones[Math.floor(X/20)+3*Math.floor(Y/12)]:s.zone,x=X%20,y=Y%12,k=y*20+x,name='',block=false
if(z==0){
if(x>=2&&x<=4&&y<=3)name='Enter cottage'
else if(x>=8&&x<=10&&y<=2)name='Market'
else if(x>=16&&x<=18&&y>=2&&y<=5)name='Bell tower'
else if(trees.includes(k)&&!s.wood.includes(k))name='Chop tree'
else if(rocks.includes(k)&&!s.rocks.includes(k))name='Mine copper'
else if(folks.includes(k))name=names[folks.indexOf(k)]
else if(pond(x,y))name='Fish'
block=!!name
if(!block&&x>=3&&x<=10&&y>=5&&y<=9){let a=s.farm[k];name=a?(a.age>=days[a.i]?'Harvest ':a.w?'Watered · ':'Water ')+crop[a.i]:mode===6?'Till soil':(s.tilled[k]?'Plant prepared · ':'Plant ')+crop[tool]}
}
if(z==1){let i=pens.findIndex(p=>Math.abs(x-p%20)<=3&&Math.abs(y-Math.floor(p/20))<=1);if(i>=0){name=(s.stock[i]?'Care · ':'Adopt · ')+animals[i];block=true}}
if(z==2){if(x>=15&&y<=4){name='Enter caves';block=true}else if(!s.gather.includes(k)){if(grove.includes(k)){name='Chop pine';block=true}else if(fungi.includes(k))name='Mushroom'}}
if(z==3){if(y>=7&&!(s.built[0]&&x===9)){name='Fish';block=true}else if(shells.includes(k)&&!s.gather.includes(k))name='Pearl'}
if(z==4){name=y>=10?'Exit cottage':y<6?(x<6?'Sleep':x>=14?'Kitchen':x>=7&&x<=12?'Upgrade':''):' ';name=name.trim();block=!!name||y<2}
if(z==5){let o=s.enemies.find(a=>a.x==x&&a.y==y);name=o?['Slime','Bat','Wisp','Guardian'][o.type]+' · '+o.hp+' HP':'Step'}
if(z>=11){name=roomTile(z,x,y);block=!!name||x==0||x==19||y<2||y==11}else if(z>=6){let obj=feature(z,x,y);if(obj){name=obj[0];block=obj[1]}}
let marker=landmark(z,x,y);if(marker){name=marker;block=true}
let npc=!block&&!routing?people.findIndex(p=>p.room===(out(z)?0:z)&&Math.round(p.x)==X&&Math.round(p.y)==Y):-1
if(npc>=0)name='Talk · '+residents[npc]
return {X,Y,z,x,y,k,name,block,npc}}
function walk(X,Y,work=false){
let end=tile(X,Y);if(!end)return
stopWalk()
if(s.zone==5){let enemy=s.enemies.find(e=>e.x===X&&e.y===Y);face=[Math.sign(X-s.x),Math.sign(Y-s.y)];if(enemy&&distance(s,enemy)<=1){action='Combat';swing=t;sound('hit')}else sound('step');step(X,Y);return}
let use=work&&end.name
let q=[[wx(),wy(),[]]],seen=new Set()
let chosen=null,score=Infinity
for(let i=0;i<q.length;i++){
let [x,y,path]=q[i],id=y*60+x;if(seen.has(id))continue;seen.add(id)
let dist=Math.abs(x-X)+Math.abs(y-Y)
if(!use&&dist===0){route=path;return}
if(use&&tile(x,y).z===end.z){
if(dist<=1){route=path;target=end;return}
if(end.block&&dist<score&&shopNames.concat(['Tea table','Counter','Display','Bookshelf','Guest bed','Fireplace','Exit','Enter cottage','Market','Bell tower','Enter caves','Fish','Sleep','Kitchen','Upgrade','Exit cottage','Talk']).concat(animals.map(v=>'Adopt · '+v),animals.map(v=>'Care · '+v)).includes(end.name)){
for(let [u,v] of dirs){let b=tile(x+u,y+v);if(b&&b.z===end.z&&b.name===end.name){chosen={path,b};score=dist;break}}}}
for(let [dx,dy] of dirs){let a=tile(x+dx,y+dy);if(a&&(!outside()||linked(x,y,a.X,a.Y))&&!a.block&&!seen.has(a.Y*60+a.X))q.push([a.X,a.Y,path.concat([a])])}
}
if(chosen){route=chosen.path;target=chosen.b;return}
$('msg').textContent='Try a nearby clear tile.'}
function useTile(a){
if(!a)return
if(outside()&&a.z!==s.zone){if(linked(wx(),wy(),a.X,a.Y))walk(a.X,a.Y);return}
if(!a.name)return
if(a.npc>=0){let p=people[a.npc];if(!visible(p)||Math.abs(wx()-p.x)+Math.abs(wy()-p.y)>1.6)return followNPC(a.npc);face=[Math.sign(p.x-wx()),Math.sign(p.y-wy())];p.dir=face.map(v=>-v);return converse(a.npc)}
if(a.z!==s.zone)return walk(a.X,a.Y,true)
if(a.name==='Shipping chest')return shipping();if(a.name==='Workshop'&&a.z===0)return craft();if(a.name==='Hill tram')return tram();if(a.name==='Cove projects'||a.name==='Repair tidewalk')return projects();if(a.name.startsWith('Till '))return till(a)
let dx=a.X-wx(),dy=a.Y-wy();if(dx||dy)face=[dx,dy]
let req=/^Plant/.test(a.name)?1:/^Water /.test(a.name)?2:/^Chop/.test(a.name)?3:/^Mine/.test(a.name)?4:a.name=='Fish'?5:0
if(req&&mode&&mode!==req){if(mode===2&&req===1)return update('Choose seeds or Auto before planting.');mode=req;update()}
swing=t;action=a.name;fx={x:a.X*24+12,y:a.Y*24+12,color:req==2?'#80e4ff':req==3?'#f1bc78':gold}
if(a.z>=11)return roomUse(a)
if(a.meeting!==undefined){let i=a.meeting,p=people[i];if(p.room===4)go(4);else if(p.room)enterRoom(p.room);return followNPC(i)}
if(a.z==0&&a.name=='Market')return enterRoom(19)
if(a.z>=6){let i=houses.findIndex(([z,x,y])=>z==a.z&&Math.abs(x-a.x)<=1&&a.y<=y&&a.y>y-3);return i>=0?enterRoom(11+i):visit(a)}
if(!['Fish','Enter cottage','Bell tower'].includes(a.name))sound(a.name.startsWith('Water')?'water':a.name.startsWith('Harvest')?'reward':'work')
act(a.x,a.y)
}
function motion(dt){
let dx=wx()*24+12-px,dy=wy()*24+12-py,len=Math.hypot(dx,dy),advance=dt*.157
moving=len>.1
if(len>advance){px+=dx*advance/len;py+=dy*advance/len;return}
px+=dx;py+=dy
if(s.zone==5||d.open)return
let a
let input=tap||held.at(-1);tap=null;if(input){face=dirs[keys[input]];a=tile(wx()+face[0],wy()+face[1])}
else if(route.length)a=route.shift()
else if(target){let obj=target;target=null;useTile(obj);return}
if(a&&outside()&&!linked(wx(),wy(),a.X,a.Y)){if(input)$('msg').textContent="Follow a marked path to leave this area.";return}
if(a&&input){
if(a.name=='Exit')return leaveRoom()
if(a.name=='Exit cottage')return go(0)
if(face[1]===-1&&a.name=='Enter cottage'&&a.x==3)return go(4)
if(face[1]===-1&&a.name=='Market'&&a.x==9)return enterRoom(19)
if(face[1]===-1&&houses.some(([z,x,y])=>z==a.z&&x==a.x&&y==a.y))return useTile(a)}
if(a&&outside()&&tile(a.X,a.Y)?.block){stopWalk();return}if(a&&!a.block){sound('step');face=[a.X-wx(),a.Y-wy()];let changed=a.z!==s.zone;s.zone=a.z;s.x=a.x;s.y=a.y;moving=true;if(changed){px=wx()*24+12;py=wy()*24+12;mouse=null;arrival=t;lastMap=-500;update(places[a.z]+' · '+tips[a.z])}else save()}
}
function fullscreen(){if(window.chrome?.webview&&location.hostname==='honeybell.local'){window.chrome.webview.postMessage('toggle');return}if(document.fullscreenElement)return document.exitFullscreen();try{document.documentElement.requestFullscreen().catch(()=>update('Fullscreen unavailable here. Open in a browser and press F11.'))}catch{update('Press F11 in your browser for fullscreen.')}}
document.onfullscreenchange=()=>{$('full').textContent=document.fullscreenElement?'⛶ Exit':'⛶ Fullscreen'}
function matching(a){
if(!a||!a.name)return false
return [false,/^Plant /.test(a.name),/^Water /.test(a.name),/^Chop /.test(a.name)&&!(a.z===0&&s.wood.includes(a.k)),a.name=='Mine copper'&&!s.rocks.includes(a.k),a.name=='Fish',a.name==='Till soil'&&!s.tilled[a.k]][mode]}
function nearest(){
if(!mode)return useTile(tile(wx()+face[0],wy()+face[1]))
let best=null,n=Infinity
for(let y=0;y<36;y++)for(let x=0;x<60;x++){
let a=tile(x,y);if(!matching(a)||a.z!==s.zone)continue
let v=Math.abs(x-wx())+Math.abs(y-wy());if(v<n){best=a;n=v}}
if(best)walk(best.X,best.Y,true);else update('No matching targets here. Switch tools or visit another area.')}
function dawn(){s.hp=maxHP();s.gather=[];if(s.house===3)s.seeds[11]+=2;s.stock[0]=s.hen;s.stock.forEach((v,i)=>s.bag[product[i]]+=v*(s.pet.includes(i)?2:1));s.pet=[];if(s.spouse>=0){s.bag[22]++;Object.values(s.farm).forEach(a=>a.w=true)}if(s.zone==5)go(0)}
function pen(i){let owned=s.stock[i],p=product[i]
menu(animals[i],items[p]+' each morning. Care doubles tomorrow’s yield.',owned?[[s.pet.includes(i)?'Already cared for':'Feed and groom · 1 energy',()=>{if(!s.pet.includes(i)&&spend()){s.pet.push(i);update('Happy '+animals[i]+'! Double '+items[p]+' tomorrow.')}}]]:[['Adopt · '+fees[i]+' coins',()=>{if(s.g<fees[i])return update('Need '+fees[i]+' coins');s.g-=fees[i];s.stock[i]=1;s.hen=s.stock[0];update('Welcome to the ranch!')} ]])}
function upgrade(){let n=s.house,g=[95,240,480][n],w=[4,8,12][n]
menu(['Starter cabin','Kitchen cottage','Family home','Grand lodge'][n],n==3?'Fully upgraded.': 'Next upgrade adds 8 health and '+['a kitchen.','a double bed for marriage.','a daily basket of starfruit seeds.'][n],n==3?[]:[['Build · '+g+' coins + '+w+' timber',()=>{if(s.g<g||s.bag[6]<w)return update('Need '+g+' coins and '+w+' timber.');s.g-=g;s.bag[6]-=w;s.house++;s.hp+=8;go(4)}]])}
function cook(){if(!s.house)return upgrade();menu('Kitchen','Stew restores 16 health and 10 energy.',[['Cook · 1 mushroom + 1 egg',()=>{if(!s.bag[21]||!s.bag[7])return update('Gather mushrooms in Pine Woods and get eggs from hens.');s.bag[21]--;s.bag[7]--;s.bag[22]++;update('Stew packed!')}],['Eat',heal]])}
function heal(){menu('Provisions','Health '+s.hp+'/'+maxHP()+' · Energy '+s.e,[22,21,7,16].map((id,i)=>[items[id]+' ×'+s.bag[id]+' · +'+[16,4,5,8][i]+' HP',()=>{if(!s.bag[id])return update('None in your pack.');s.bag[id]--;s.hp=Math.min(maxHP(),s.hp+[16,4,5,8][i]);s.e=Math.min(24+8*s.tools,s.e+[10,2,6,5][i]);update('Feeling better!')}]))}
const bios=[
['Pip',0,'I save the crooked radishes for seed. They make the best faces.','The seed drawer smells like summer even in frost.','The old orchard','Grandma planted a tree the year I was born. I found a second sapling under it. Where should it grow?','Beside the school path','Right next to the old tree','Children will eat the first apples on their way home.','They’ll blossom side by side. I like that.','That sapling finally has two leaves. Would you put your name beside mine on its little sign?'],
['Mira',4,'I can tell which boat came home just from the squeak of the ropes.','Trout hide in the shadow of the pier at noon.','A folded chart','This chart ends where my father turned back. Shall we put another line on it?','Draw a route past the reef','Mark a safe cove first','I’ll pack an extra sail. You get the compass.','We’ll name the cove after whoever spots it first.','I kept the chart dry through three storms. Today I want you to take the helm.'],
['Sol',3,'Every third lantern on the pier flickers. I count them on my way home.','A cracked lens makes two little moons on the water.','The last lantern','The lighthouse lost its colored glass. Which pane should I fit tonight?','Warm amber','Sea green','Amber makes even the rain look warm.','Green! The whole bay looks like a firefly.','I made a smaller lantern from the leftover glass. It’s yours for the walk home.'],
['Nell',7,'The crust sings when a loaf starts cooling. Put your ear near it.','There’s flour on my sleeves again. My apron is spotless.','A secret recipe','I found a recipe in the oven wall. The final ingredient is smudged.','Try honey','Try a pinch of sea salt','That golden crust will bring the whole street in.','That tastes exactly like the bread we ate as kids.','I’ve written your version into my recipe book. Shall we bake the first batch together?'],
['Bram',6,'Count the rings in that plank. It remembers a very dry summer.','I make little boats out of offcuts for the harbor kids.','One good plank','There’s enough cedar left for one last project. What does the town need?','A bench by the well','A birdhouse','I’ll round the edges so nobody catches a sleeve.','I know a sparrow who needs a roof.','The cedar still smells of the forest. I carved our initials underneath.'],
['Iris',19,'The palest pearls are almost blue before the sun comes up.','Hold a shell against the light and you can see where it grew.','A mismatched pair','I’ve got two odd pearls. Everyone wants a matching pair.','Make a necklace','Keep them in the window','One for each side of the clasp. Lovely.','They catch the afternoon light better apart.','Someone asked for the odd pearls today. I saved one for you.'],
['Jun',2,'A hen followed me from the ranch. I think she spotted the berries.','I draw the first new leaf of each season in a little book.','The runaway hen','There she is, hiding in the berry patch. How do we coax her out?','Leave a trail of berries','Sit quietly and wait','She ate every single one. Even the sour one.','She’s asleep on my shoe. You win.','The hen laid an egg in my sketchbook. I drew her portrait on the next page.'],
['Tess',20,'My boots have a different color of mud for every cave floor.','I mend my own pack. The purple stitches mark my longest trip.','Echo test','The ridge repeats the last word you say. What should we shout?','Adventure!','Pancakes!','Hear that? The mountain wants to come too.','Now the mountain is hungry. So am I.','I can hear your echo whenever I take that trail. Next time we climb together.'],
['Rowan',16,'I can balance a milk bottle on the cart all the way to the market.','There’s a squeaky wheel in the shop. I use it as a doorbell.','The midnight cart','The festival cart needs a design before morning. What goes on the side?','Paint a fox','Paint the moon','A fox with a basket of eggs. Perfect.','A silver crescent will shine under the lamps.','Our cart won the parade ribbon. I cut it in two so we each get a piece.'],
['Lumi',21,'I listen for frogs to find the path through the reeds.','I’m collecting sounds for a song about the marsh.','Reed music','I’ve got the first three notes. How should the song end?','A high whistle','A low hum','Even the gulls are singing along!','That sounds like the ferry on a foggy day.','I finished the marsh song. You’re the only person who knows the harmony.']]
let film=null
function social(){menu('Neighbors','Follow a resident to their current location. Give one favorite gift daily. Stories unlock at 2 and 7 hearts.',residents.map((v,i)=>{
let p=people[i],z=p.room||zones[Math.floor(p.y/12)*3+Math.floor(p.x/20)]
return [v+' ♥ '+s.friends[i]+' · '+places[z]+' · '+items[bios[i][1]],()=>track(i)]}))}
function friend(i){
let [name,k,early,late,title]=bios[i],add=()=>{if(s.friends[i]<10&&++s.friends[i]==5)s.g+=50}
if(!s.talk.includes(i)){s.talk.push(i);add()}update('Visited '+name)
let h=s.friends[i],a=[],memory=s.memories[i],line=memory!==undefined&&s.day%3==0?bios[i][8+memory]:s.minute<720?early:late
if(s.spouse===i)line=['I left stew in your pack. Come home before the stars fade.','I checked the garden this morning. Let’s save one row for flowers.'][s.day%2]
if(h>=2&&memory===undefined)a.push(['★ '+title,()=>scene(i,0)])
if(h>=7&&memory!==undefined&&!s.memories['end'+i])a.push(['★ '+title+' · reunion',()=>scene(i,1)])
if(!s.gift.includes(i)&&s.bag[k])a.push(['Give '+items[k],()=>{s.bag[k]--;s.gift.push(i);add();sound('heart');friend(i)}])
if(i<3&&s.spouse<0&&h>=5&&s.date<0)a.push(['Invite on a date',()=>{s.date=i;add();update('Dating '+name);scene(i,2)}])
if(s.spouse<0&&s.date===i)a.push(['Propose · 10 hearts, home 2, 1 pearl',()=>{if(h<10||s.house<2||!s.bag[19])return update('Reach 10 hearts, upgrade twice and gather a beach pearl.');s.bag[19]--;s.spouse=i;go(4);Object.assign(people[i],{room:4,x:6,y:7,path:[],rest:0});scene(i,3)}],['End relationship',()=>{if(confirm('End this relationship?')){s.date=-1;update('You remain friends.')}}])
if(memory!==undefined)a.push(['Replay memory',()=>scene(i,0,true)])
if(s.memories['end'+i])a.push(['Replay reunion',()=>scene(i,1,true)])
if(s.spouse===i)a.push(['Replay wedding',()=>scene(i,3,true)])
if(people[i]?.room>=11&&!homeRoom(people[i].room)&&s.zone===people[i].room)a.push(['Shop',()=>roomUse({name:'Counter'})])
menu(name+' ♥ '+h+'/10',line+'<p>Favorite · '+items[k]+'<br>'+(s.spouse===i?'Married':s.date===i?'Dating':i<3?'Dates unlock at 5 hearts.':'Friendship')+' · '+(h<2?'Story at 2 hearts':h<7?'Reunion at 7 hearts':'Close friends')+'</p>',a)}
function scene(i,kind,replay=false,page=0){
let b=bios[i],title=[b[4],b[4]+' · reunion','Under the lanterns','Wedding day'][kind],line=kind==0?b[5]:kind==1?b[10]:kind==2?['There’s a spot where the orchard meets the sea. I brought a blanket.','I tied the boat to the pier so we can watch the stars from here.','I lit the path to the lighthouse just for us.'][i]:'The harbor bells ring as you and '+b[0]+' exchange vows. Flower petals drift out to sea.'
let a=[]
if(page)line=kind===0?b[8+s.memories[i]]:kind===1?'A keepsake from '+b[0]+'. You received '+items[b[1]]+'.':kind===2?'You share the last slice of pie. '+b[0]+' squeezes your hand.':'Your partner will water crops overnight and pack a stew for you.'
if(!page&&kind===0&&!replay)a=[0,1].map(j=>[b[6+j],()=>{s.memories[i]=j;s.friends[i]=Math.min(10,s.friends[i]+1);update('New memory with '+b[0]);scene(i,kind,false,1)}])
else if(!page)a.push(['Continue',()=>{if(kind===1&&!replay&&!s.memories['end'+i]){s.memories['end'+i]=true;s.bag[b[1]]++;update('Keepsake from '+b[0])}scene(i,kind,replay,1)}])
film={i,kind,start:t-(page?1800:0)}
menu(title,'<canvas id="film" width="336" height="130"></canvas><p><b>'+b[0]+'</b>　'+line+'</p>',a)
d.className='scene';sound('heart');drawFilm()}
function drawFilm(){
if(!film||!$('film'))return
let old=ctx;ctx=$('film').getContext('2d')
try{
let {i,kind,start}=film,elapsed=t-start,p=Math.min(1,elapsed/1550),sunset=kind>=2||i%2===1
for(let j=0;j<6;j++)R(0,j*14,336,15,(sunset?['#3a325f','#604378','#955689','#c97183','#ed9366','#ffcb80']:['#408fa8','#5eabb8','#75c5cc','#97d7d3','#bde9d2','#ffe6af'])[j])
oval(248,42,16,16,milk)
for(let j=0;j<16;j++)oval(j*24,81,30,13+Math.floor(Math.sin(j)*9),'#37646a')
R(0,74,336,54,'#40869a');for(let j=0;j<65;j++)R(j*119%334+Math.sin(t/500+j)*4,77+j*31%49,7,1,j%4?'#6cadb5':gold)
R(0,99,336,31,'#633c37');for(let j=0;j<5;j++)R(0,100+j*6,336,5,'#b3704f')
for(let x of [34,302]){R(x,30,6,82,ink);R(x+1,30,2,80,'#be7953')}
for(let j=0;j<=268;j++){let y=27+18*Math.sin(j/268*Math.PI);R(34+j,y,1,1,ink);if(j%22===0){oval(34+j,y+4,4,5,'#e8754c');R(33+j,y+2,3,5,milk)}}
if(kind<2&&[0,6,9].includes(i)){R(0,99,336,31,'#708947');for(let x of [32,67,275,307])oak(x,100,x,season());for(let j=0;j<33;j++)R(j*71%335,103+j*7%24,3,2,j%2?milk:gold)}
if(kind<2&&[2,3,4,8].includes(i)){R(0,0,336,80,'#733e39');for(let j=0;j<11;j++)R(0,j*8,336,7,'#955443');for(let x of [28,126,224]){R(x,15,83,50,ink);R(x+4,19,75,42,'#354b66');R(x+39,16,4,48,gold);R(x,39,83,3,gold)}R(0,80,336,20,'#b46b48');for(let x of [54,280]){R(x,57,4,40,ink);oval(x+2,57,9,12,gold);R(x,52,4,11,milk)}}
if(kind==3){for(let x of [119,213]){R(x,26,5,75,milk);for(let j=0;j<9;j++)oval(x+2,26+j*8,4,4,j%2?'#fa9da5':'#80b15b')}for(let j=0;j<20;j++)oval(120+j*5,26-Math.sin(j/19*Math.PI)*12,4,4,j%2?milk:'#ff9dab')}
let walker={dir:[-1,0],path:p<1?[1]:[]}
human(250-65*p,96,shirts[i],hair[i],walker)
let f=face,m=moving,sw=swing;face=[1,0];moving=p<1;swing=-1000;human(86+66*p,96,'#e85535',gold);face=f;moving=m;swing=sw
if(p===1)sprite(168,63+Math.sin(t/320)*2,['.11.11.','1111111','1111111','.11111.','..111..','...1...'],[ink,kind===3?'#fff5c8':'#ff8185'])
for(let j=0;j<35;j++)R((j*43+t/38)%336,(j*71+t/48)%130,3,2,kind==3?'#ffcdda':'#fff0aa')
}finally{ctx=old}}

const grove=[22,24,26,28,30,32,34,62,66,69,72,82,92,123,127,130,135,142,146,152,162,166,169,174,178,203,205,207,214,217],fungi=[44,88,104,133,157,184,190],shells=[83,110,137],distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y)
function worldAct(x,y,k){
if(s.zone==5)return step(x,y)
if(s.zone==1){let i=pens.findIndex(p=>Math.abs(x-p%20)<=3&&Math.abs(y-Math.floor(p/20))<=1);if(i>=0)return pen(i)}
if(s.zone==2&&x>=15&&y<=4)return go(5)
if(s.zone==3&&y>=7&&!(s.built[0]&&x===9))return cast()
if(s.zone==4){if(y>=10)return go(0);if(x<6&&y<6)return sleepMenu();if(x>=14&&y<6)return cook();if(x>=7&&x<=12&&y<=5)return upgrade();if(y>=10)return go(0)}
let id=s.zone==2?grove.includes(k)?6:fungi.includes(k)?21:0:s.zone==3&&shells.includes(k)?19:0
if(id&&!s.gather.includes(k)&&spend()){s.gather.push(k);earn(2);s.bag[id]++;update('Collected '+items[id])}
update()}
function spawn(){let f=s.floor;s.enemies=Array.from({length:2+Math.floor(f/2)},(_,i)=>{let boss=f==6&&!i,hp=boss?28:3+f+i%2;return {x:8+i*2,y:2+(i*3+f)%8,hp,max:hp,type:boss?3:(i+f)%3}})}
function stairs(){if(s.clear<6){s.floor=s.clear+1;go(5)}else menu('The crystal heart','The guardian sleeps. A clear note echoes all the way to the farm.',[['Return to farm',()=>go(0)],['Replay the caves',()=>{s.floor=1;s.clear=0;go(5)}]])}
function step(x,y){
if(x<0||x>19||y<0||y>11)return
let list=s.enemies,e=list.find(o=>o.x==x&&o.y==y)
if(!list.length)return stairs()
function move(a,b){let dx=b.x-a.x,dy=b.y-a.y;for(let [u,v] of (Math.abs(dx)>Math.abs(dy)?[[Math.sign(dx),0],[0,Math.sign(dy)]]:[[0,Math.sign(dy)],[Math.sign(dx),0]])){if((u||v)&&!list.some(o=>o.x==a.x+u&&o.y==a.y+v)){a.x+=u;a.y+=v;break}}}
let msg='Moved',hurt=0
if(e&&distance(s,e)<=1){let n=3+s.charm+rank(4);e.hp-=n;msg='Hit for '+n;if(e.hp<=0){earn(4,2);list.splice(list.indexOf(e),1);s.bag[20]++;s.g+=10;msg='Crystal found · +10 coins'}}
else move(s,{x,y})
if(!list.length){s.clear=s.floor;s.g+=40;update('Floor cleared! +40 coins. Click anywhere to continue.');return menu('Floor '+s.floor+' cleared','Crystal ×'+s.bag[20]+' · HP '+s.hp,[[s.floor==6?'Claim victory':'Descend',stairs],['Return to farm',()=>go(0)]])}
for(let o of list){if(distance(s,o)<=1)hurt+=o.type==3?5:o.type+1;else move(o,s)}
s.hp-=hurt;if(s.hp<=0){s.hp=1;s.enemies=[];go(4);return update('Rescued! Sleep to recover. This floor resets.')}
update(msg+(hurt?' · Lost '+hurt+' HP':'')+' · Click an adjacent monster to strike.')}
function charm(){menu('Crystal workshop','Power '+(3+s.charm+rank(4))+' · '+s.bag[20]+' crystals in pack.',s.charm>=5?[]:[['Upgrade power · 2 crystals',()=>{if(s.bag[20]<2)return update('Defeat monsters for crystals.');s.bag[20]-=2;s.charm++;update('Power upgraded!')}]])}
function sprite(x,y,rows,palette,scale=2){rows.forEach((row,j)=>[...row].forEach((v,i)=>{if(v!='.')R(x+(i-row.length/2)*scale,y+(j-rows.length/2)*scale,scale,scale,palette[+v])}))}
function beast(x,y,i){
let art=[
['.....33..','....3111.','1...11012','11.1111..','1111111..','.11111...','..2.2....'],
['.2.......2.','..1000001..','01111011110','..1011101..','..1333331..','..1303031..','...33333...','..00...00..'],
['..11.11..','.1111111.','111111111','110000011','.0101010.','.1000001.','..03330..','..0...0..'],
['..11.11..','..11.11..','.2202202.','022022020','.2202202.','...0.0...'],
['....111....','..1122211..','.112222221.','11202220221','12222222221','12220002221','11111111111'],
['0.........0','00..0.0..00','02000000020','02200000220','.000303000.','..0.000.0..','....1.1....'],
['....1....','...121...','..12221..','.1202021.','112222211','.1122211.','..11211..','....1....'],
['2...333...2','12.31313.21','11111111111','12000200021','12030203021','.122222221.','11110001111','21111111112','..11...11..']]
oval(x,y+9,12,4,'#17203955');sprite(x,y+Math.sin(t/300+x)*1.5,art[i],[i==5?'#38294b':ink,i<4?milk:i==4?'#42a36b':i==6?'#77e7f4':'#8660bb',i==4?'#96ef93':i==6?'#4374c1':gold,i==1?'#ed9184':'#f85448'],i==7?3:2)}
function worldDraw(rand){
let z=s.zone,f=s.floor;if(z<4)meadow(z)
for(let j=0;j<12;j++)for(let i=0;i<20;i++){
let x=i*24,y=j*24,k=j*20+i,col=['','#95bf59','#498459',j>=7?'#258da9':'#f3ce8b','#bc7548',['','#403858','#374863','#414064','#284958','#513857','#562f46'][f]][z]
if(z>=4||z===3&&j>=7)R(x,y,24,24,col)
if(z==4){R(x,y,24,1,'#834531');R(x+(j%2)*12,y,1,24,'#834531')}
for(let n=0;n<6;n++)R(x+rand(20),y+rand(22),rand(5)+1,2,n%2?'#110c291c':'#fff7ba28')

if(z==2&&fungi.includes(k)&&!s.gather.includes(k))sprite(x+12,y+12,['..111..','.11211.','1121111','..222..','..222..'],[ink,'#ff6d49',milk])
if(z==3&&shells.includes(k)&&!s.gather.includes(k)){oval(x+12,y+15,9,5,'#db8d86');oval(x+12,y+10,6,6,'#d1d5ff');oval(x+10,y+8,3,3,'white')}
if(z==3&&j>=7){R(x,y+Math.sin(i+t/700)*2,24,j==7?5:1,j==7?milk:'#5ec7cb');R(x+Math.sin(t/600+i)*5,y+10,9,2,'#72dedd')}
if(z==5&&(!j||j==11||!i||i==19)){oval(x+12,y+12,14,13,'#211e38');oval(x+12,y+8,12,10,'#514969');if(k%3==0)sprite(x+10,y+9,['..1..','..12.','.112.','21121','.222.'],[ink,f%2?'#9ef0ed':'#ff94be','#9270c1'])}
}
if(z<4)borders(z);if(z==2)for(let k of grove)if(!s.gather.includes(k))pine(k%20*24+12,Math.floor(k/20)*24+18,k);if(z==1){
pens.forEach((k,i)=>{let x=k%20*24+12,y=Math.floor(k/20)*24+12
for(let v of [-33,33]){R(x-84,y+v,168,5,ink);R(x-84,y+v,168,3,'#dc9854');for(let u=-84;u<=84;u+=24){R(x+u,y+v-5,5,14,ink);R(x+u,y+v-5,4,11,'#ffcb72')}}
R(x-64,y-8,24,12,ink);R(x-62,y-6,20,6,gold)
if(s.stock[i])beast(x+Math.sin(t/900+i)*18,y,i)
else label(x,y,'+ ADOPT')
label(x,y-32,animals[i]+(s.pet.includes(i)?' *':''))})}
if(z==2)caveArch()
if(z==3){for(let x of [19,54,392,453])palm(x,68);seaside(480);dock(65,152,52)}
if(z==4){R(0,0,480,56,'#744432');for(let x=0;x<480;x+=24)R(x,1,22,51,'#9a5c39')
for(let x of [104,300]){R(x,8,42,38,ink);R(x+3,11,36,32,'#79cfe5');R(x+19,10,4,35,milk);R(x,25,40,3,milk)}
R(130,125,220,106,'#85394a');R(135,130,210,96,gold);R(138,133,204,90,'#b84948')
let w=s.house>=2?80:48;R(43,49,w,84,ink);R(46,54,w-6,72,milk);R(46,76,w-6,47,'#41879c');label(68,41,'SLEEP')
R(181,74,101,43,ink);R(183,76,97,34,'#e19a53');label(232,94,'UPGRADE '+s.house)
R(367,57,64,65,ink);R(372,64,54,51,'#636171');oval(399,92,17,14,s.house?'#ed6839':ink);label(399,44,'KITCHEN')
if(s.house==3)for(let i=0;i<7;i++)R(380+i*8,197,6,24,colors[i])

label(240,264,'TO FARM')}
if(z==5){label(240,17,'DEPTH '+f+' / 6   POWER '+(3+s.charm+rank(4)));for(let o of s.enemies){let x=o.x*24+12,y=o.y*24+12;beast(x,y,o.type+4);R(x-10,y-17,20,3,ink);R(x-10,y-17,20*o.hp/o.max,3,'#ff6761')}if(!s.enemies.length)label(240,90,'CONTINUE')}
}
function hint(k){let x=k%20,y=Math.floor(k/20),a=s.farm[k]
if(s.zone==5){let o=s.enemies.find(b=>b.x==x&&b.y==y);return o?['Slime','Bat','Wisp','Guardian'][o.type]+' '+o.hp+' HP':'Step'}
if(s.zone==1){let i=pens.findIndex(p=>Math.abs(x-p%20)<=3&&Math.abs(y-Math.floor(p/20))<=1);return i<0?'':(s.stock[i]?'Care · ':'Adopt · ')+animals[i]}
if(s.zone==2)return x>=15&&y<=4?'Enter caves':s.gather.includes(k)?'':grove.includes(k)?'Timber':fungi.includes(k)?'Mushroom':''
if(s.zone==3)return y>=7?'Fish':shells.includes(k)&&!s.gather.includes(k)?'Pearl':''
if(s.zone==4)return y>=10?'Farm':y<=5?(x<6?'Sleep':x>=14?'Kitchen':x>=7&&x<=12?'Upgrade':''):s.spouse>=0&&x<7?names[s.spouse]:''
if(folks.includes(k))return names[folks.indexOf(k)]
if(a)return crop[a.i]+' · '+(a.age>=days[a.i]?'Harvest':a.w?'Watered':'Water')
if(x>=3&&x<=10&&y>=5&&y<=9)return 'Plant '+crop[tool]
return pond(x,y)?'Fish':trees.includes(k)?'Timber':rocks.includes(k)?'Copper':''}
c.onmousemove=e=>{let b=c.getBoundingClientRect();hover=Math.floor((e.clientX-b.left-4)*20/(b.width-8))+20*Math.floor((e.clientY-b.top-4)*12/(b.height-8))}
c.onmouseleave=()=>hover=-1

const patterns=[
'....g.g../...ggg.../....b..../..brrrr../.brwwrrb./.brrrrrb./..brrrb../...bbb.../....w....',
'.....bbb./....bwwb./...bwwb../..bwwb.../.bwwb..../.bwb...../..byb..../.by.by.../b...b....',
'...bbb.../..b...b../b.brrrbb./brbrrbrb./.brrrbbb./.brrrrrb./..bbbbb../.w......./w.w......',
'...bbbb../..bybwwb./..bybwwb./..bybbbb./..byb..../..byb..../..byb..../..bbb..../.........',
'..bbbbb../.bwwwwwb./bwbbybbwb/b..byb..b/...byb.../...byb.../...byb.../...byb.../...bbb...',
'......bb./.....bybw/....byb.w/...byb..w/..byb...w/.byb....r/byb.....r/b.......b/.........',
'....b..../...bwb.../..bwwwb../.bwwwwwb./.bwwwwwb./..bwwwb../...bbb.../........./.........',
'...ggg.../..grrrg../.brrrrrb./.brwwrrb./..brrrb../...brb.../....b..../........./.........',
'........./....rrr../b..brrrb./brbrrrwrb/brrrwrbrb/brbrrrrb./b..brrb../....bb.../.........',
'....bb.../..bbwwbb./.brwrrrb./brrrbrbrb/brbrrrbrb/.brrrrrb./..bbbbb../........./.........',
'.....bb../....byyb./...byyryb/..byyryyb/.bbbyyyb./byybbby../byrbyb.../.bbb...../.........',
'...bbb.../..bwwwb../..bwwwb../.bwwwwwb./.bwwwrrb./.bwwwwrb./..brrrb../...bbb.../.........',
'...bbb.../...bwb.../..bwwwb../..brrrb../..brrrb../..bwwwb../..bwwwb../..bbbbb../.........',
'..bb.bb../.bwwbwwb./bwwwwwwwb/bwrwwrwwb/.bwwwwwb./..bbbbb../........./........./.........',
'....b..../...brb.../..brwrb../.brrwrrb./.brwwrrb./..brrrb../...brb.../....b..../.........',
'...bbb.../..brrrb../.brwwrrb./brrwrrrrb/brrrrrrrb/.bbwwwbb./...bwb.../...bbb.../.........',
'..w..w.../...w..w../.bbbbbbb./brryryrrb/bwwwwwwwb/.brwwwrb./..bbbbb../........./.........']
function glyph(id){
let n=id>=40?id-40:id>=8&&id<=15?id-4:id,p=id>=40||id<4||id>=8&&id<=15?0:id>=30?id-30:({4:8,5:9,6:10,7:11,16:12,17:13,18:12,19:11,20:14,21:15,22:16})[id]
let col={b:'#482e32',g:'#4f9237',r:p===0?colors[n]:({2:'#449bb1',8:'#54afcf',9:'#bf6338',10:'#ac6438',11:'#d9ac84',12:id==18?'#e99e26':'#6eb9d4',13:'#cfab93',14:'#7184db',15:'#c94b39',16:'#ed7245'})[p]||'#e25b39',w:'#fff9db',y:'#db9043'}
return '<svg viewBox="0 0 9 9" shape-rendering="crispEdges" aria-hidden="true">'+patterns[p].split('/').map((row,y)=>[...row].map((v,x)=>v=='.'?'':'<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+col[v]+'"/>').join('')).join('')+'</svg>'}
function inventory(){
menu('Backpack','Select a seed to equip it or an item to use or sell it. <b>'+s.g+' coins</b><div id="goods"></div>')
d.className='pack';d.scrollTop=0
$('goods').innerHTML=[['Seeds',crop,s.seeds,40],['Harvest & supplies',items,s.bag,0]].map(([name,list,counts,base])=>'<h3>'+name+'</h3><div class="grid">'+list.map((v,i)=>'<button class="'+(counts[i]?'':'empty')+'" onclick="inspectItem('+(base+i)+')">'+glyph(base+i)+'<b>'+counts[i]+'</b>'+v+'</button>').join('')+'</div>').join('')}
function inspectItem(n){
d.close()
if(n>=40){choose(n-40);return}
let a=[],food=[22,21,7,16].indexOf(n)
if(s.bag[n]){
a.push(['Ship all overnight · '+s.bag[n]*quote(n)+' coins',()=>{ship(n,s.bag[n]);shipping()}]);if(food>=0)a.push(['Eat · +'+[16,4,5,8][food]+' health',()=>{s.bag[n]--;s.hp=Math.min(maxHP(),s.hp+[16,4,5,8][food]);s.e=Math.min(24+8*s.tools,s.e+[10,2,6,5][food]);update('Ate '+items[n])}])
for(let count of new Set([1,s.bag[n]]))a.push(['Sell '+count+' · '+count*sale(n)+' coins',()=>{s.bag[n]-=count;s.g+=count*sale(n);update('Sold '+items[n]);inventory()}])}
menu(items[n]+' ×'+s.bag[n],sale(n)+' coins each · '+(items[n]=='Pearl'?'Keep one for a proposal.':n==20?'Spend in the caves to upgrade power.':n==6||n==5?'Used for construction.':'Stored in your backpack.'),[...a,['Back to bag',inventory]])}
function save(){try{localStorage.setItem(key,JSON.stringify(s))}catch{offline=true}}
function update(m){if(m&&/Purchased|Sold|Delivery complete|Festival prize/.test(m))sound('reward');
if(m)$('msg').textContent=m
save()
hud()
let labels=['Auto',crop[tool]+' '+s.seeds[tool],'Water','Axe','Pick','Fish','Hoe','Food','Bag','Map']
buttons=[()=>selectMode(0),seeds,()=>selectMode(2),()=>selectMode(3),()=>selectMode(4),()=>selectMode(5),()=>selectMode(6),heal,inventory,atlas]
let arts=[icon(1),glyph(40+tool),glyph(32),glyph(33),glyph(34),glyph(35),glyph(31),glyph(22),icon(3),icon(0)]
if(s.zone==5){labels=['Power','Heal','Leave','Bag','Map'];buttons=[charm,heal,()=>go(2),inventory,atlas];arts=[icon(7),icon(6),icon(8),icon(3),icon(0)]}
$('bar').innerHTML=labels.map((v,i)=>'<button title="'+((i+1)%10)+' · '+v+'" class="'+(s.zone!=5&&mode==i?'on':'')+'" onclick="buttons['+i+']()"><i>'+((i+1)%10)+'</i>'+arts[i]+'<span>'+v+'</span></button>').join('')}
function selectMode(i){if(mode===i&&i)return nearest();mode=i;update(['Auto · Click a tile to walk and use the right tool.','','Water · Click planted soil.','Axe · Click a tree.','Pick · Click a copper rock.','Rod · Click water to cast.','Hoe · Till an empty plot to cut growth by one night.'][i]+(i?'  E · nearest target':''))}

function choose(i){mode=1;tool=i;update(crop[i]+' • '+days[i]+' watered nights • Click soil or E to plant nearby.')}
function menu(title,body,actions=[]){stopWalk();sound("menu");
fish=0;d.className=actions.length>7?'wide':'';d.innerHTML='<button class="close" aria-label="Close" onclick="d.close()">×</button>'+tabNav(title)+'<h2>'+title+'</h2>'+body+'<p></p>'
for(let [label,fn] of [...actions,['Back to cove',()=>{}]]){let b=document.createElement('button');b.textContent=label;b.onclick=()=>{d.close();fish=0;fn()};d.append(b)}d.showModal();d.scrollTop=0}
function buy(n,fn){if(s.g<n)return update('You need '+n+' coins.');s.g-=n;fn();update('Purchased!');market()}
function sale(i){return values[i]+(i==season()?6:0)+(i===4?4*rank(1):[6,19,21].includes(i)?2*rank(2):[5,20].includes(i)?3*rank(3):i<4||i>=8&&i<=15?2*rank(0):0)}
function market(){menu('Clover Market · '+s.g+' coins','Season bonus +6 coins for '+crop[season()]+'. All seeds grow year round.',[
...items.flatMap((v,i)=>s.bag[i]?[['Sell '+v+' ×'+s.bag[i]+' • '+sale(i)*s.bag[i]+' coins',()=>{s.g+=sale(i)*s.bag[i];s.bag[i]=0;update('Sold '+v);market()}]]:[]),
...crop.map((v,i)=>['Buy '+v+' seed • '+cost[i]+' coins • '+days[i]+' days',()=>buy(cost[i],()=>{s.seeds[i]++;tool=i;mode=1})]),
...(!s.hen?[['Hen • 70 coins • one egg daily',()=>buy(70,()=>s.hen=s.stock[0]=1)]]:[]),
...(s.tools<3?[['Boots • 100 coins • +8 daily energy',()=>buy(100,()=>{s.tools++;s.e+=8})]]:[]),
...(!s.well?[['Sprinklers • 180 coins • automatic watering',()=>buy(180,()=>{s.well=1;Object.values(s.farm).forEach(a=>a.w=true)})]]:[])])}
function goal(){let j=jobs[s.level];return j?'Tower stage '+(s.level+1)+'/3 needs '+j[0]+' coins, '+j[1]+' timber and '+j[2]+' copper.':'The bell is ringing! Your farm can keep growing.'}
function journal(){menu('Farm journal','WASD walk · Space interact · E use selected tool · I bag · M walking map · F fullscreen · N neighbors · P planner · C craft · L skills · V shipping · Tab or scroll cycles tools · Esc cancels route<p>'+goal()+'</p>'+'<p>'+progress()+'</p>'+names.map((n,i)=>n+' ♥ '+s.friends[i]+'/10').join(' · ')+'<p>Click trees for timber, stones for copper and water for trout. Chat daily and give gifts. Earn 50 coins at five hearts. Sleep to grow watered crops and renew resources.</p>',[['Planner & shipping',planner],['Community projects',projects],['Relationships',social],['House upgrades',upgrade],['Eat food',heal],['Restore tower',tower],...(s.bag[7]&&s.e<24+s.tools*8?[['Eat egg • +6 energy',()=>{s.bag[7]--;s.e=Math.min(s.e+6,24+s.tools*8);update('Fresh breakfast!')}]]:[]),['Export save',()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(s)]));a.download='Honeybell.json';a.click()}],['Import save',()=>{let f=document.createElement('input');f.type='file';f.onchange=async()=>{try{let a=JSON.parse(await f.files[0].text());if(!legacy.every(k=>typeof a[k]==typeof s[k])||!Array.isArray(a.bag))throw Error();if(confirm('Replace current farm?')){s=a;migrate();resetPeople();snap();update('Farm loaded')}}catch{update('Invalid save file')}};f.click()}]])}
function tower(){let j=jobs[s.level];menu('Honeybell Tower',goal(),j?[['Contribute materials',()=>{if(s.g<j[0]||s.bag[6]<j[1]||s.bag[5]<j[2])return update('Gather more supplies. '+goal());s.g-=j[0];s.bag[6]-=j[1];s.bag[5]-=j[2];s.level++;update(goal());if(s.level==3)menu('The first chime','The whole village gathers at the shore. As the last note fades, a fleet of lantern boats returns to Honeybell Cove. You restored the tower in '+s.day+' days!')}]]:[])}
function sleepMenu(){menu('Rest & time',Object.values(s.farm).filter(a=>!a.w&&a.age<days[a.i]).length+' crops still need water. Tomorrow · '+forecast()+' · '+pending()+' coins pending.',[...[[480,'08:00 · work'],[720,'12:00 · noon'],[1020,'17:00 · town gathering'],[1200,'20:00 · evening']].filter(([n])=>n>s.minute).map(([n,title])=>['Wait until '+title,()=>{s.minute=n;update('Time passed. '+title)}]),['Sleep until tomorrow',()=>night(true)]])}
function spend(n=1){if(s.e<n){update('Low energy. Sleep or eat an egg in the journal.');return false}s.e-=n;return true}
function cast(){if(!spend(2))return;let zone=16+rank(1)*2;sound('fish');update('Line cast.');menu('Reel in a trout','Stop the marker inside the green band.<div style="background:linear-gradient(90deg,#db995f '+(50-zone)+'%,#71b575 '+(50-zone)+'% '+(50+zone)+'%,#db995f '+(50+zone)+'%);height:24px"><div id=pin style="width:5px;height:24px;background:#312738"></div></div>',[['Reel in',()=>{if(Math.abs(Math.sin(t/440))*49<zone){earn(1,2);s.bag[4]++;sound('reward');update('Caught a trout!')}else update('It slipped away.')}]]);fish=1}
function pond(x,y){return x>=12&&y>=7&&(x>13||y>7)&&(x<19)}
function act(x,y){if(x<0||x>=20||y<0||y>=12)return
let k=y*20+x,a=s.farm[k],i=folks.indexOf(k)
if(s.zone)return worldAct(x,y,k);if(i>=0)return friend(i)
if(x>=2&&x<=4&&y<=3)return go(4)
if(x>=8&&x<=10&&y<=2)return market()
if(x>=16&&x<=18&&y>=2&&y<=5)return tower()
if(pond(x,y))return cast()
for(let [arr,used,id] of [[trees,s.wood,6],[rocks,s.rocks,5]])if(arr.includes(k)){if(used.includes(k))return update('Returns tomorrow.');if(spend(2)){earn(id==5?3:2);used.push(k);s.bag[id]++;update(items[id]+' ×'+s.bag[id])}return}
if(x>=3&&x<=10&&y>=5&&y<=9){
if(a&&a.age>=days[a.i]){earn(0,2);s.bag[slot(a.i)]++;s.grown[a.i]=1;delete s.farm[k];return update('Harvested '+crop[a.i]+'! Sell at the market.')}
if(a){if(a.w)return update(crop[a.i]+' • watered • '+(days[a.i]-a.age)+' nights left');if(spend()){a.w=true;update('Watered '+crop[a.i])}return}

if(!s.seeds[tool])return seeds()
if(spend()){let prep=s.tilled[k]||s.compost>0;if(!s.tilled[k]&&prep)s.compost--;delete s.tilled[k];s.seeds[tool]--;s.farm[k]={i:tool,age:prep?1:0,w:!!(s.rain||s.well)};update(s.rain||s.well?'Planted and watered.':'Planted! Click again to water.')}return}
update()}
const R=(x,y,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(Math.floor(x),Math.floor(y),w,h)},ink='#523337',gold='#ffcd55',milk='#fff2c4'
function oval(x,y,w,h,col){for(let j=-h;j<=h;j++){let l=Math.round(w*Math.sqrt(1-j*j/(h*h)));R(x-l,y+j,l*2+1,1,col)}}
function label(x,y,str){ctx.font='bold 10px monospace';ctx.textAlign='center';let w=str.length*6+10;R(x-w/2,y-10,w,14,ink);ctx.fillStyle=milk;ctx.fillText(str,x,y+1)}
function human(x,y,color,hat,walker=null){
let me=hat===gold,dir=me?face:walker?.dir||[0,1],stride=(me&&moving||(walker?.path.length&&!(walker.delay>0||walker.wait>0)))?Math.round(3*Math.sin(t/68)):0,beat=me?t-swing:999,pose=beat<360?Math.sin(beat/360*Math.PI):0
x=Math.round(x);y=Math.round(y);oval(x,y+8,9,3,'#17283655')
for(let j of [-1,1]){let u=x+j*3-2,v=y+3+j*stride;R(u,v-3,5,9,ink);R(u+1,v-3,3,6,'#305070');R(u,v+4,4,1,'#b36741')}
y-=Math.abs(stride)>1?1:Math.round(Math.sin(t/430+x*.07)*.65)
R(x-6,y-6,12,11,ink);R(x-5,y-5,10,9,color);R(x-4,y-1,8,5,'#345579')
for(let j of [-1,1]){let v=y-4-j*stride-(j==1?pose*5:0);R(x+j*6-2,v,5,8,ink);R(x+j*6-1,v+1,3,3,color);R(x+j*6-1,v+4,3,3,'#ffbb80');R(x+j*3-1,y-4,2,6,'#426797');R(x+j*3-1,y,1,1,gold)}
R(x-7,y-16,14,12,bark);R(x-8,y-14,16,8,ink);R(x-6,y-14,12,8,'#a75032')
if(dir[1]>=0){let u=x+dir[0]*2;R(u-5,y-13,10,8,'#f9b472');R(u-4,y-10,8,5,'#ffd195');if(t%4200>140)for(let i of [-3,2])R(u+i+dir[0],y-10,2,3,'#362838');R(u-5,y-7,2,1,'#ee8864');R(u+3,y-7,2,1,'#ee8864');if(t%4200>140)for(let i of [-3,2])R(u+i+dir[0],y-10,1,1,milk);R(u,y-6,2,1,'#ac5939')}
if(me){R(x-7,y-14,2,5,'#64372e');R(x+5,y-14,2,5,'#64372e');sprite(x,y-17,['...000000...','..01111110..','..01222210..','..03333330..','001111111100','.000000000.'],[ink,gold,'#fff0a0','#cc5634'])}
else {oval(x,y-15,7,5,hat);R(x-7,y-15,3,6,hat);R(x+4,y-15,3,4,hat);R(x-3,y-19,4,1,'#ffffff66')}
if(pose){ctx.save();ctx.translate(x+(dir[0]<0?-7:7),y);ctx.scale(dir[0]<0?-1:1,1);ctx.rotate(-.8+pose*2);R(0,-16,3,18,ink);R(1,-16,1,18,'#db9b51')
if(action.startsWith('Water')){R(-3,-14,10,9,'#4798b1');R(5,-12,6,3,'#9bdfed')}
else if(action.startsWith('Plant')){R(-2,-14,7,9,milk);R(0,-12,4,4,'#86bd45')}
else {R(-3,-18,11,6,ink);R(-2,-17,9,4,'#afbcc5');R(6,-17,2,5,milk)}ctx.restore()}
}
const artCache=new Map()
function art(id,x,y,w,h,fn){
let img=artCache.get(id)
if(!img){
img=document.createElement('canvas');img.width=w;img.height=h
let old=ctx;try{ctx=img.getContext('2d');fn()}finally{ctx=old}
if(artCache.size>220)artCache.clear()
artCache.set(id,img)}
ctx.drawImage(img,Math.round(x),Math.round(y))}
function rng(k){let v=(k|0)+18351;return n=>{v=(Math.imul(v,1664525)+1013904223)>>>0;return Math.floor(v/4294967296*n)}}
const bark='#392837',leaf=[
['#113a35','#18523b','#247044','#459338','#78b63c','#acd955','#d8ed78'],
['#103935','#11553e','#177143','#258f44','#4aaf43','#85d24b','#c6ed70'],
['#542b35','#873731','#ab4b26','#d56e2c','#f39530','#ffbd42','#ffe98a'],
['#253e51','#30576a','#55818a','#80b5ba','#b6dcdd','#daeeee','#fffafa'],
['#502742','#84365b','#b34d71','#df6a8e','#fa92a1','#ffb7ba','#ffebd2']]
function crown(x,y,size,p,r){
for(let [i,j,m] of [[0,0,10],[-6,-1,6],[6,0,6],[3,-6,6],[-4,-6,6]]){
let a=x+Math.round(i*size/10),b=y+Math.round(j*size/10),q=Math.ceil(m*size/10)
oval(a,b,q,q,p[0]);oval(a,b-1,q-1,q-1,p[1])}
let cl=[]
for(let i=0;i<26;i++){
let u=r(19)-9,v=r(17)-10;if(u*u+v*v>101)continue
cl.push([x+Math.round(u*size/10),y+Math.round(v*size/10),Math.max(3,Math.floor(size*(3+r(3))/10)),Math.min(4,Math.max(1,Math.floor(2.8-v/5-u/8)))])}
cl.sort((a,b)=>a[1]-b[1])
for(let [a,b,q,m] of cl){
oval(a,b,q,q-1,p[m-1]);oval(a,b-1,q-1,q-1,p[m]);oval(a-1,b-2,q-2,Math.max(1,q-3),p[m+1])
for(let j=0;j<q;j++){let x=a+r(q*2)-q,y=b+r(q)-q;R(x,y,2+r(2),2,p[m+r(2)]);R(x-1,y,2,1,p[m+2])}}
}
function oak(x,y,k,z){
let i=Math.abs(k)%9,p=leaf[z===0&&i%4===2?4:z]
art('tree'+z+'-'+i,x-28,y-57,60,66,()=>{
let r=rng(i*13)
oval(31,57,21,5,'#1432344d');oval(28,56,12,4,'#1d342f70')
for(let j=0;j<17;j++){let n=j>12?j-12:0;R(22-n,39+j,12+n*2,1,bark);R(24-n,39+j,7+n,1,'#764235');R(25-n,39+j,2,1,'#ae6a3e')}
crown(28,26,16+i%3,p,r);crown(26,16,10,p,r)
})}
function pine(x,y,k){
let i=Math.abs(k)%5
art('fir'+i+'-'+season(),x-21,y-57,46,64,()=>{
let r=rng(i*35),p=season()==3?leaf[3]:['#103636','#12433a','#155944','#22754c','#339443','#75b73f','#c2de5a']
oval(23,57,16,4,'#102c3655');R(17,39,8,19,bark);R(19,45,3,12,'#955432')
for(let j=0;j<4;j++){
let h=17-j*4
for(let a=-h;a<=h;a++){
let b=47-j*10-Math.floor(Math.abs(a)/3)+r(4),n=18-Math.floor(Math.abs(a)*15/h)
R(21+a,b-n,1,n,p[0]);R(21+a,b-n,1,n-2,p[1]);R(21+a,b-n,1,Math.max(1,n-4),p[2+(a<2?1:0)])
for(let v=0;v<3;v++)R(20+a,b-n+r(Math.max(1,n-4)),2,2,p[2+r(2)+(a<0?1:0)+(j==3?1:0)])}}
})}
function bloom(x,y,col){
R(x,y-1,1,4,'#40742d');R(x-2,y+1,2,1,'#58932c');R(x+1,y,2,1,'#3c752d');R(x-1,y-3,3,5,col);R(x-2,y-2,5,3,col);R(x,y-2,1,2,'#ffc744')}
function meadow(z){
art('field'+z+'-'+season(),0,0,480,288,()=>{
let r=rng(z*221),base=['#a3ce52','#87c74c','#dcb14d','#d0e9de'][season()]
if(z===2)base='#70a749';if(z===9)base='#75aa69';if(z===10)base='#ada28b';if(z===3||z===7)base='#f4d390'
R(0,0,480,288,base)
for(let j=0;j<185;j++){let x=r(480),y=r(288),v=j%2?'#38663b10':'#fff68419';for(let n=0;n<5;n++)oval(x+r(30)-15,y+r(14)-7,r(14)+4,r(6)+1,v)}
for(let i=0;i<3200;i++){let x=r(480),y=r(288);R(x,y,1+r(4),1+r(2),i%2?'#fffcb541':'#36542526')
if(i%7===0&&![3,7,10].includes(z)){R(x-1,y-1,1,2,'#4d8b3399');R(x+1,y-2,1,3,'#48863499');R(x+3,y-1,1,1,'#3a892699');R(x,y+1,3,1,'#effb7980')}}
if(![3,7,10].includes(z))for(let i=0;i<52;i++){let x=r(480),y=r(288);for(let j=0;j<=r(4);j++)bloom(x+r(13),y+r(8),[milk,'#ffd54b','#ff9592','#afa2ee'][i%4])}
})}
function trail(x,y,X,Y){
let n=Math.max(1,Math.round(Math.hypot(X-x,Y-y))),r=rng(x*31+y)
for(let j=0;j<=n;j+=2){
let u=x+(X-x)*j/n,v=y+(Y-y)*j/n,m=11+r(3)
if(x===X){R(x-m,v,2*m,2,'#92633772');R(x-m+1,v,2*m-2,2,'#d3a55e');R(x-m+3,v,2*m-6,2,'#efca81')}
else if(y===Y){R(u,y-m,2,2*m,'#92633772');R(u,y-m+1,2,2*m-2,'#d3a55e');R(u,y-m+3,2,2*m-6,'#efca81')}
else oval(u,v,10,10,'#edc47c')
if(j%4===0){let a=x===X?r(20)-10:0,b=x===X?0:r(20)-10;R(u+a,v+b,2+r(3),1,'#c99250');R(u+a,v+b-1,2,1,'#ffe6a5')}}
}
function cottage(x,y,w,shop,title){
let id=title|| (shop?'MARKET':'HOME'),idx=({HOME:0,MARKET:1,BAKERY:2,WORKSHOP:3,GEAR:4,SEEDS:5,FISH:3,PEARLS:4})[id]||0
let pal=[['#702e31','#a73a26','#cc5132','#ec7743','#ffad5c'],['#163946','#21535a','#267171','#38948a','#7ac4ae'],['#752f3e','#a44a44','#bf6552','#dd8060','#ffa773'],['#283245','#344666','#475e80','#5f81a0','#96b8c9'],['#423046','#664368','#825074','#ad728b','#e6a9a2'],['#274538','#376345','#48845a','#6aaa61','#a6da79']][idx]
art('shop'+id+shop,x-9,y-70,86,82,()=>{
let r=rng(555+idx),f='#60362b'
oval(43,70,40,6,'#18392c66')
R(9,32,64,39,bark);R(11,36,60,32,'#895035')
for(let j=0;j<7;j++){R(11,36+j*5,60,4,'#d39050');R(11,36+j*5,60,1,'#fac674');for(let i=0;i<5;i++)R(11+r(52),37+j*5,5,1,'#aa5d34')}
for(let a of [9,28,50,68]){R(a,33,5,37,bark);R(a+1,34,3,35,f);R(a+1,36,1,31,'#bd7543')}
for(let a of [14,55]){
R(a,45,13,16,bark);R(a+1,46,11,13,'#875043');R(a+2,47,9,11,'#4d868e');R(a+2,50,9,8,'#96d8cb')
R(a+2,47,1,4,milk);R(a+6,47,1,11,f);R(a,52,12,1,f);R(a-1,59,15,3,bark);R(a,59,13,1,'#ffca80')
for(let j=0;j<4;j++)bloom(a+j*3+2,62,j%2?'#fc7976':milk)}
R(31,43,19,28,bark);R(33,45,15,24,'#a4542b');for(let i=0;i<4;i++)R(34+i*4,45,1,24,'#713824')
R(35,47,11,9,bark);R(36,48,9,7,'#ffcc63');R(40,48,1,7,f);R(36,51,9,1,f);R(44,60,2,2,gold)
for(let j=0;j<3;j++){R(30-j*2,68+j*3,21+j*4,4,bark);R(31-j*2,68+j*3,19+j*4,2,'#c28958');R(31-j*2,68+j*3,19+j*4,1,'#fed59a')}
R(12,1,10,20,bark);R(14,2,6,18,'#b15a3a');R(11,1,12,4,bark);R(12,2,10,2,'#efb179')
for(let j=0;j<8;j++){
let a=9-j,b=8+4*j
R(a-2,b-2,86-2*a,8,bark);R(a,b,82-2*a,5,pal[0])
for(let u=a+1;u<81-a;u+=5){R(u,b,4,4,pal[1+r(2)]);R(u,b,1,4,pal[3]);R(u,b+3,4,1,pal[1]);if(r(4)===0)R(u,b+1,3,1,pal[4])}
R(a-1,b,2,4,'#f3b66b');R(81-a,b,2,4,'#945234')}
R(8,6,66,4,bark);R(9,7,64,2,pal[4]);R(4,40,74,2,'#432c2e')
if(!title&&!shop||id==='HOME'){
for(let j=0;j<20;j++){R(40-j,17+j,j*2+1,4,bark);if(j>3)R(43-j,18+j,2*j-5,3,'#f6c882')}
R(34,28,13,10,bark);R(36,30,9,7,'#5aa2ab');R(40,30,1,7,milk);R(36,33,9,1,milk)}
else{
for(let i=0;i<10;i++){R(11+i*6,39,6,8+i%2,bark);R(11+i*6,38,6,7+i%2,i%2?'#fff0be':pal[3]);R(11+i*6,42,6,2,i%2?'#e3bb84':pal[1])}
label(41,29,id)}
})}

function outskirts(z,w,h){
let l=Math.ceil((w-480)/2)+4,m=Math.ceil((h-288)/2)+4,paths=exits(z),r=rng(873+z*151)
for(let j=-Math.ceil(m/288);j<=Math.ceil(m/288);j++)for(let i=-Math.ceil(l/480);i<=Math.ceil(l/480);i++){
ctx.save();ctx.translate(480*i,288*j);meadow(z);ctx.restore()}
function bank(a,b,y){
let n=b-a
for(let [pad,c] of [[0,'#73993c'],[2,'#45692e'],[3,'#84512e'],[6,'#563d32'],[8,'#86dfc4'],[10,'#45b7ae'],[14,'#2599af'],[21,'#167ca2'],[31,'#146891']])if(n>2*pad)R(a+pad,y,n-2*pad,1,c)
if(y%4===0){R(a+4,y,2,3,'#c68547');R(b-5,y,2,3,'#c68547')}
if(n>26&&r(3)===0)R(a+10+r(n-24),y,1+r(6),1,'#a6fff68a')
}
let river=z===0||z===2||z===8,coast=z===3||z===7
function shore(y){return Math.round(-19-12*Math.sin(y/39+z)-6*Math.sin(y/18))}
if(river){
for(let y=-m;y<288+m;y++){
let b=shore(y)+r(3)-3,a=b-53-Math.round(12*Math.cos(y/27)+9*Math.sin(y/53))+r(3)
bank(a,b,y)
if(y%23===0){let x=b+2+r(5);for(let i=0;i<4;i++){let v=4+r(7);R(x+i*2,y-v,1,v,'#396b32');R(x+i*2,y-v,1,2,'#d1db54')}}
if(y%59===0){oval(b-14,y+1,5,3,'#1b6956');oval(b-14,y,5,3,'#87bd42');bloom(b-14,y-3,'#ffd4eb')}}
}
if(coast){
for(let x=-l;x<480+l;x++){
if(z===7&&x>=384)continue
let y=167+Math.round(3*Math.sin(x/19)+2*Math.sin(x/7))+r(3)
R(x,y,1,128+m,'#127d98');R(x,y,1,35,'#279ab0');R(x,y,1,20,'#4bb9bd');R(x,y,1,8,'#83e0cc');R(x,y,1,3,milk)
for(let i=0;i<4;i++)R(x,y+r(124+m),2+r(5),1,'#aafaf54f')}
}
function clear(x,y){
if(x>-16&&x<496&&y>-8&&y<331||z===6&&(x<0&&Math.abs(y-87)<45||x>480&&Math.abs(y-201)<45))return false
if(river&&x>shore(y)-103&&x<6)return false
if(coast&&y>159&&(z===3||x<401)||z===0&&y>285&&x>282&&x<475)return false
return !paths.some(g=>g.dx?Math.abs(y-g.v-12)<42&&Math.abs(x-g.u)<l+10:Math.abs(x-g.u)<42&&Math.abs(y-g.v)<m+32)}
let groups=[]
for(let j=-Math.ceil(m/89);j<=Math.ceil((288+m)/89);j++)for(let i=-Math.ceil(l/102);i<=Math.ceil((480+l)/102);i++){
let rnd=rng(z*71+14641*i+19313*j),x=i*102+12+rnd(70),y=j*89+rnd(75)
for(let n=0;n<(z===2?7:3);n++){
let a=x+rnd(48)-24,b=y+rnd(39)-19
if(!clear(a,b))continue
groups.push([a,b,rnd(56)])}}
for(let [x,y,k] of groups.sort((a,b)=>a[1]-b[1])){
if(z===10)stone(x,y,8+k%14,k)
else if(coast)palm(x,y)
else if(k%6===0)stone(x,y,4+k%8,k)
else if(z===2||k%5===0)pine(x,y,k)
else if(k%3===0)crown(x,y-4,7+k%4,leaf[season()],rng(k))
else oak(x,y,k,season())}
if(z===0){oak(516,68,6,season());crown(498,71,8,leaf[season()],r);stone(512,88,7,88);oak(547,245,3,season());oak(518,264,7,season());stone(492,278,8,12)}
if(z===6){fenceLine(-98,87,6);fenceLine(490,201,6)}
for(let g of paths){let x=g.u-g.dx*24,y=g.v-g.dy*17;trail(x,y,x+g.dx*(l+16),y+g.dy*(m+16))}
}

function fenceLine(x,y,n){
for(let j of [-9,-4]){R(x,y+j,n*14,4,bark);R(x,y+j,n*14,2,'#cb8744');R(x,y+j,n*14,1,'#faca72')}
for(let i=0;i<=n;i++){let a=x+14*i;R(a-2,y-13,5,15,bark);R(a-1,y-12,3,12,'#9b603b');R(a-1,y-11,1,11,'#d98743');R(a-1,y-12,3,2,'#ffe09a')}}
function pool(){
art('lake',282,156,184,210,()=>{
let r=rng(3)
for(let j=0;j<210;j++){
let x=Math.round(6+34*Math.exp(-j/23)+4*Math.sin(j/11)+r(3)),y=174-Math.round(9*Math.cos(j/19)+r(3)+10*Math.exp(-j/24))
if(j>131){let v=(j-131)/76,mid=89+8*Math.sin(v*5),half=80*Math.sqrt(Math.max(0,1-v*v));x=Math.round(mid-half+r(3));y=Math.round(mid+half-r(3));if(y-x<3)break}
for(let [w,c] of [[0,'#688d2b'],[2,'#47682d'],[4,'#865234'],[6,'#523e36'],[9,'#5bc9be'],[12,'#299fb3'],[17,'#1684a7'],[24,'#126e94']])if(j>w+3&&y-x>2*w)R(x+w,j,y-x-2*w,1,c)
if(j>131&&j%3===0&&y-x>60)R(x+25+r(y-x-55),j,1+r(6),1,"#7afbe055");if(j%4===0){R(x+5,j,2,3,'#d18a50');R(y-6,j,2,3,'#cc8a4b')}}
for(let j=0;j<480;j++){let x=42+r(99),y=25+r(108);R(x,y,r(7)+1,1,j%3?'#7afbe032':'#05467744')}
for(let [x,y] of [[56,52],[119,99],[126,91],[38,96],[118,42],[64,60]]){oval(x,y+2,6,4,'#194c58');oval(x,y,6,4,'#26733f');oval(x-1,y-1,5,3,'#86c646');R(x+1,y,4,1,'#339298');if(x%3)bloom(x-2,y-3,'#ffb3d5')}
})
for(let j=0;j<24;j++){let x=325+j*37%96,y=190+j*59%96;R(x+Math.sin(t/850+j)*4,y,2+Math.round(2*Math.sin(j+t/560)),1,'#b1f5ea')}
}
function soil(u,v,k,wet){
art('earth'+(k%4)+wet,u,v,24,24,()=>{
let r=rng(k%4);R(0,0,24,24,wet?'#603e34':'#a65b30')
for(let j=0;j<3;j++){R(1,2+j*8,22,6,wet?'#71412e':'#b67239');R(3,2+j*8,18,1,wet?'#945640':'#dd9450')}
for(let i=0;i<28;i++){let a=r(22),b=r(23);R(a,b,1+r(3),1,i%3?'#431c1d55':'#ffe49a70')}
})}
function cobbles(){
art('plaza',0,0,480,288,()=>{
let r=rng(18)
for(let j=0;j<36;j++)for(let i=-1;i<41;i++){
let x=i*12+j%2*6,y=j*8
if(!(x>86&&x<386&&y>87&&y<265||y>82&&y<119&&x>36&&x<441||x<110&&y>136&&y<173||x>230&&x<268&&y>=264))continue
R(x,y,12,8,'#756657');R(x,y,11,7,['#b8a48c','#c8b49b','#d2bfa5','#bba997'][r(4)]);R(x+1,y,9,1,'#ead4ac');R(x+2+r(5),y+4,2,1,'#a9917488')
}
for(let x of [107,358])for(let y of [124,225]){oval(x,y,11,6,'#534442');oval(x,y-2,10,6,'#c2895f');crown(x,y-9,9,leaf[1],r);for(let j=0;j<4;j++)bloom(x-7+j*4,y-10+r(6),'#ff93a1')}
})}
const lamps={0:[[46,100],[255,100],[297,150],[445,146]],1:[[22,148],[456,148]],2:[[365,113]],3:[[87,145]],6:[[91,134],[388,134],[150,247],[342,247],[236,97]],7:[[100,152],[193,152],[407,150]],8:[[267,139]],9:[[249,146]],10:[[424,161]]}
function lampposts(z){
for(let [x,y] of lamps[z]||[]){
oval(x,y,6,3,'#19253555');R(x-3,y-5,7,7,bark);R(x-1,y-24,3,21,'#29293a');R(x,y-21,1,16,'#87726a');R(x-4,y-29,9,10,bark);R(x-3,y-28,7,7,'#ffd779');R(x,y-28,1,7,'#ac583b')
for(let j=0;j<6;j++){R(x-j,y-34+j,1+2*j,1,'#26313c');R(x-j,y-34+j,1,1,'#62888b')}
R(x,y-35,1,2,gold)}}
function evening(w,h){
let m=s.minute,dark=Math.max(0,Math.min(1,Math.max((m-1040)/180,(407-m)/118)))
if(!dark)return
R(left,topY,w,h,'rgba(255,113,39,'+(.26*Math.sin(dark*Math.PI))+')')
R(left,topY,w,h,'rgba(13,24,73,'+dark*.57+')')
let z=s.zone
ctx.save();ctx.translate(ox(z)*24,oy(z)*24)
function glow(x,y,n){
for(let j=n;j>1;j-=2)oval(x,y,j,Math.ceil(j*.9),'rgba(255,174,62,'+(dark*.076*(1-j/n))+')')}
for(let [x,y] of lamps[z]||[]){glow(x,y-22,39);R(x-3,y-28,7,7,'#ffbd43');R(x-2,y-27,5,5,'#fff4b9')}
for(let [a,x,y] of z===0?[[0,84,89],[0,228,68]]:houses.map(([a,b,c])=>[a,b*24+12,c*24+22]))if(a===z){
for(let b of [x-20,x+21]){glow(b,y-17,21);R(b-4,y-23,9,11,'#ffbd52');R(b-4,y-22,9,3,'#fff1ae');R(b,y-23,1,11,'#905128');R(b-4,y-18,9,1,'#905128')}}
ctx.restore()
for(let i=0;i<34;i++)R(left+(i*149+Math.sin(i+t/1100)*8)%w,topY+(i*61+Math.sin(t/800+i)*8)%h,1,2,'#ffe995bb')
}
function stone(x,y,r,i){
let q=rng(i)
oval(x,y,r+2,Math.ceil(r*.4),'#3727396a')
for(let j=-r;j<=r;j++){
let h=Math.floor(Math.sqrt(r*r-j*j)*.95+q(2))
R(x+j,y-h,1,h+1,'#483747')
if(h>2)R(x+j,y-h+1,1,h-1,j<r*.28?'#817783':'#605663')
if(h>4&&j<r*.67)R(x+j,y-h+1,1,Math.ceil(h*.44),'#ada19d')
if(h>6&&j<1&&j>-r*.7)R(x+j,y-h+1,1,2,'#d6bf9c')}
for(let j=0;j<r/2;j++)R(x+q(r)-r*.6,y-q(Math.ceil(r*.55)),2,1,'#5a505c')}
function caveArch(){
art('cavepath',360,0,120,120,()=>{
let r=rng(77)
for(let y=6;y<108;y+=15)for(let x=14;x<114;x+=19)stone(x+r(6),y,13+r(5),r(100))
for(let j=0;j<2;j++){oval(52,77,32-j*5,34-j*4,j?'#181a2c':'#443749');R(20+j*5,77,64-j*10,31,j?'#181a2c':'#443749')}
for(let x of [22,78]){R(x,65,8,43,bark);R(x+1,65,4,42,'#965735');R(x+2,70,1,35,'#dc8643');R(x-2,89,12,6,'#494350')}
R(17,56,73,10,bark);R(19,58,69,6,'#945333');R(19,58,69,2,'#eaa457')
for(let j=0;j<5;j++){R(49-j*2,85+j*5,2,6,'#968685');R(57+j*2,85+j*5,2,6,'#968685');R(46-j*2,87+j*5,16+j*4,2,'#bf8348')}
for(let i=0;i<6;i++)crown(7+i*21,10+r(8),11,leaf[1],r)
label(53,50,'ECHO CAVES')})}
function palm(x,y){
for(let j=0;j<43;j++){let u=x+Math.floor(Math.sin(j/14)*5);R(u-3,y-j,7,1,bark);R(u-2,y-j,4,1,j%4?'#b26938':'#e0a258')}
for(let a of [-1,1])for(let k=0;k<3;k++)for(let i=0;i<21;i++){let u=x+a*i,v=y-40-k*4+Math.floor(i*i/24-i*(k+1)/3);R(u,v,2,7,'#164637');R(u,v-1,2,4,k==2?'#78bb41':'#359644');if(i%3===0)R(u,v-1,1,4,'#a3d647')}
oval(x,y-36,3,4,'#864439');oval(x+5,y-37,3,3,'#b47338')}
function seaside(n){
art('ocean'+n,0,156,n,132,()=>{
let r=rng(144)
R(0,16,n,116,'#127d98')
for(let x=0;x<n;x++){
let h=11+Math.round(3*Math.sin(x/19)+2*Math.sin(x/7))+r(3)
R(x,h,1,35,'#279ab0');R(x,h,1,20,'#4bb9bd');R(x,h,1,8,'#83e0cc');R(x,h,1,2+r(3),'#fff7d3')
for(let j=0;j<2;j++)R(x,h+r(110),r(5),1,'#aafaf555')}
})
for(let x=0;x<n;x+=8)R(x,173+Math.sin(t/720+x/18)*3,6,1,'#fff9dba6')}
function dock(x,y,w){
for(let j=0;j<12;j++){let v=y+j*8;R(x,v,w,8,bark);R(x+1,v+1,w-2,6,j%3?'#ae6638':'#97542e');R(x+1,v+1,w-2,1,'#eea75b');R(x+10+j*7%(w-26),v+4,14,1,'#733d26');for(let a of [x+4,x+w-6])R(a,v+3,2,2,bark)}
for(let i of [x,x+w-1])for(let a of [y+9,y+51,y+90]){R(i-4,a-8,9,15,bark);R(i-2,a-8,4,14,'#995431');oval(i,a-9,5,3,bark);oval(i,a-9,4,2,'#f4b963');R(i-1,a-10,3,2,'#94512f')}}
function fen(x,y,k){
art('fen'+k,x-66,y-65,132,132,()=>{
let r=rng(k)
for(let j=-60;j<61;j++){
let q=Math.round(Math.sqrt(3600-j*j)*(k===1?1:.87)+3*Math.sin(j/6)+r(3))
for(let [i,col] of [[0,'#527330'],[3,'#735133'],[6,'#4f4838'],[8,'#68ceb1'],[12,'#329ba2'],[18,'#217d89']])if(q>i)R(66-q+i,66+j,2*(q-i),1,col)
if(q>20)R(66+r(q)-q/2,66+j,2+r(6),1,'#a0fff854')}
for(let j=0;j<18;j++){let a=38+r(52),b=35+r(60);oval(a,b,5,3,'#215d4a');oval(a,b-1,5,3,'#80bd46');R(a,b,4,1,'#208086');if(j%4===0)bloom(a,b-3,'#ff99bd')}
for(let j=0;j<13;j++){let a=18+r(22),b=92+r(10);R(a,b-13,2,16,'#416424');R(a,b-18,2,7,'#9a5630')}
})}
function farmFruit(x,y,a){
let r=rng(a.i*34+x+y),ripe=a.age>=days[a.i],h=4+Math.round(10*Math.min(1,a.age/days[a.i]))
oval(x,y+5,9,3,'#43263960')
for(let i=-1;i<2;i++){
let u=x+i*5,v=y+5-h+Math.abs(i)*3
R(u-1,v,2,h-1,'#31572b')
for(let j=0;j<h;j+=4){let q=u+(j%8===0?-2:2);oval(q,v+j,3,2,'#29512c');oval(q,v+j-1,3,1,'#6da633');R(q-2,v+j-2,3,1,'#badd41')}
if(ripe&&a.i===1){R(u-2,v-5,5,10,'#91521d');R(u-1,v-6,3,10,'#ffc228');for(let b=0;b<4;b++)R(u-1,v-6+b*2,2,1,'#fff39a')}
if(ripe&&a.i===2)for(let b=0;b<3;b++){let l=u+r(5)-2,m=v+r(8);oval(l,m,2,2,'#35204c');oval(l,m-1,2,1,'#8753b9');R(l-1,m-2,1,1,'#e0beff')}}
if(ripe&&![1,2].includes(a.i)){oval(x,y,7,6,bark);oval(x,y-1,6,5,colors[a.i]);R(x-4,y-3,3,2,milk);R(x,y-8,2,3,'#43763c')}
if(ripe){let v=y-10+Math.sin(t/280);R(x+8,v,5,1,milk);R(x+10,v-2,1,5,milk)}}


function details(z){
if(z==0){}
if(z==2){for(let i=0;i<65;i++){let x=i*137%480,y=i*77%288;R(x,y,2,2,'#f5ed9b');R(x+2,y-2,2,2,'#ebae75')}}
if(z==3){for(let i=0;i<48;i++){let x=i*117%480,y=175+i*53%107;R(x+Math.sin(t/670+i)*5,y,6,1,'#c0f6ec');R(x+6,y-1,3,1,'#b1e6de')}}
if(z<3)for(let i=0;i<7;i++){let x=215+Math.sin(t/1800+i*35)*198,y=135+Math.cos(t/2200+i*24)*118;R(x,y,1,4,ink);for(let j of [-1,1])R(x+j*(2+Math.sin(t/100+i)),y-1,2,3,i%2?milk:'#ffb663')}
}
function borders(z){

if(z===1){trail(-10,156,488,156);trail(232,156,232,302)}
if(z===2){trail(276,-8,276,132);trail(276,132,490,132);trail(276,132,276,300);trail(346,132,382,99)}
if(z===3){trail(-8,132,227,132);trail(227,132,228,-10);trail(227,132,490,132)}
for(let i=0;i<110;i++){
let x=(i*73)%480,y=(i*119)%288
if(z===2&&y<23&&Math.abs(x-276)>15||z===3&&y<21&&Math.abs(x-232)>17){
oval(x,y-9,10,6,z===2?'#659545':'#98b758');R(x,y-12,3,2,milk)}
if(z===1&&x<22&&Math.abs(y-156)>20||z===3&&x<20&&Math.abs(y-132)>18&&y<168){
oval(x-8,y,7,7,z===1?'#9dc958':'#789850');R(x-6,y,2,3,gold)}}}
function house(...args){cottage(...args)}
function paint(){
let z=season(),seed=772,rand=n=>{seed=seed*16807%2147483647;return Math.floor(seed/2147483647*n)}
if(s.zone>=11)paintRoom(s.zone);else if(s.zone>=6)townPaint(s.zone,rand);else if(s.zone)worldDraw(rand);else {meadow(0)
trail(74,108,373,108);trail(276,108,276,300);trail(276,156,493,156);trail(84,84,84,108);trail(228,72,228,108)
pool();fenceLine(6,22,4);fenceLine(121,24,4);fenceLine(47,273,11)
for(let i of [0,1])for(let j of [0,1]){let x=70+i*192,y=118+j*120;R(x,y,4,4,'#633b26')}
for(let y=0;y<12;y++)for(let x=0;x<20;x++){
let u=x*24,v=y*24,k=y*20+x
if(x>=3&&x<=10&&y>=5&&y<=9){let a=s.farm[k];soil(u,v,k,!!a?.w)
if(a)farmFruit(u+12,v+13,a)}}
borders(0);for(let k of trees){let x=k%20*24+12,y=Math.floor(k/20)*24+17;oval(x,y,12,5,'#39573355');R(x-4,y-8,9,10,ink);R(x-2,y-8,4,9,'#b46d3f');if(s.wood.includes(k))continue
if(y>=250){art("hedge"+k%3+z,x-14,y-16,29,22,()=>crown(14,10,8,leaf[z],rng(k)));continue}oak(x,y,k,z)}
for(let k of rocks)if(!s.rocks.includes(k)){let x=k%20*24+12,y=Math.floor(k/20)*24+14;oval(x,y,11,8,ink);oval(x,y-2,10,8,'#6b6c80');oval(x-2,y-6,7,4,'#abb4b7');R(x,y-4,5,5,'#d47742');R(x,y-4,4,2,gold)}
house(52,89,64,false);house(196,68,64,true)
for(let j of [398,430]){R(j,64,9,70,ink);R(j+2,65,4,66,'#bf7448')}
for(let j=0;j<=s.level;j++)R(394,128-j*8,49,6,'#975032')
for(let j=0;j<12;j++)R(418-2*j,40+2*j,2+j*4,3,j%2?'#376074':'#467f8d')
if(s.level){oval(418,83,11,15,s.level==3?gold:'#bd8760');R(404,91,29,5,gold)}
oval(418,88,13,4,'#68392c');R(405,85,27,4,'#d98724');oval(418,80,10,12,'#e9a734');R(410,74,3,10,'#ffde5c');R(414,89,7,4,'#d99230');label(418,57,'BELL '+s.level+'/3')
folks.forEach((k,i)=>human(k%20*24+12,Math.floor(k/20)*24+13,['#ff8973','#87d9ca',gold][i],['#a4312d','#473554','#85462d'][i]))
if(s.hen){let x=48+Math.sin(t/900)*13;oval(x,175,8,6,milk);R(x+3,165,6,8,milk);R(x+4,163,4,3,'red');R(x+8,169,4,2,gold)}
}}
let left=0,topY=0
function draw(time){
requestAnimationFrame(draw)
let dt=Math.min(70,time-lastTime);if(dt<13)return
t=lastTime=time
if(fish&&d.open&&$('pin'))$('pin').style.marginLeft=49+49*Math.sin(t/440)+'%'
tick(dt);if(!paused)motion(dt);scoreTick();if(d.open&&$('film'))drawFilm()
let W=c.clientWidth,H=c.clientHeight
if(!W||!H)return
let floating=outside()&&W>=1150&&H>=680&&$('stage').clientHeight===H;let scale=outside()?Math.min(W/552,H/(floating?440:342)):Math.min(W/480,H/288)
let w=Math.round(W/scale),h=Math.round(H/scale)
if(c.width!==w||c.height!==h){c.width=w;c.height=h;ctx.imageSmoothingEnabled=false}
left=ox(s.zone)*24+Math.round((480-w)/2)
topY=oy(s.zone)*24+Math.round((288-h)/2)+(floating?11:0)
R(0,0,w,h,'#182c36');ctx.save();ctx.translate(-left,-topY)
let zone=s.zone
if(outside()){ctx.save();ctx.translate(ox(zone)*24,oy(zone)*24);surround(zone,w,h+(floating?24:0));ctx.restore()}
for(let z of [zone]){
let x=ox(z)*24,y=oy(z)*24
if(x>=left+w||x+480<=left||y>=topY+h||y+288<=topY)continue
ctx.save();ctx.translate(x,y);if(!outside()){ctx.beginPath();ctx.rect(0,0,480,288);ctx.clip()}
s.zone=z;try{paint();details(z);landmarks(z);lampposts(z)}finally{s.zone=zone;ctx.restore()}}
if(outside()){ctx.save();ctx.beginPath();ctx.rect(ox(zone)*24,oy(zone)*24-14,480,302);ctx.clip()}
if(mode&&outside())for(let j=Math.max(0,Math.floor(topY/24));j<Math.min(36,(topY+h)/24);j++)for(let i=Math.max(0,Math.floor(left/24));i<Math.min(60,(left+w)/24);i++){
if(matching(tile(i,j))){let x=i*24,y=j*24;R(x+3,y+20,18,2,'#ffe48baa');R(x+3,y+17,2,3,gold);R(x+19,y+17,2,3,gold)}}
for(let a of route)oval(a.X*24+12,a.Y*24+12,2,2,'#fff6b7bb')
if(s.zone!=5)showPeople();else human(px,py,'#e85535',gold)
if(fx&&t-swing<400){let m=(t-swing)/400;for(let i=0;i<9;i++)R(fx.x+Math.sin(i*4)*m*18,fx.y-42*m+42*m*m+Math.cos(i*3)*8,3,3,fx.color)}
if(outside())ctx.restore()
if(s.rain&&outside()){R(left,topY,w,h,'#32468433');for(let i=0;i<130;i++)R(left+i*137%w,topY+(i*127+t/6)%h,1,6,'#ffffff88')}
if(outside()){lighting(w,h);ctx.save();ctx.translate(ox(zone)*24,oy(zone)*24);signs(zone);ctx.restore()}if(t-lastMap>120){lastMap=t;drawMap($('mini'),false)}
let a=mouse&&!d.open?point(mouse):null
if(a){let x=a.X*24,y=a.Y*24;for(let j of [0,22])for(let k of [0,22]){R(x+(j?18:0),y+k,6,2,milk);R(x+j,y+(k?18:0),2,6,milk)}}
$('tip').textContent=a?.name||''
if(outside()&&t-arrival<340)R(left,topY,w,h,'rgba(13,35,37,'+(.8*(1-(t-arrival)/340))+')')
ctx.restore()}
function point(e){
let b=c.getBoundingClientRect(),x=left+(e.clientX-b.left)*c.width/b.width,y=topY+(e.clientY-b.top)*c.height/b.height
if(outside()){
let u=x-ox(s.zone)*24,v=y-oy(s.zone)*24
for(let g of exits(s.zone))if(Math.abs(u-(g.u-g.dx*13))<(g.dx?30:32)&&Math.abs(v-g.v)<(g.dx?15:22))return {...tile(g.X,g.Y),gate:true,name:'Walk to '+places[g.to]}
if(u<0||v<0||u>=480||v>=288)return null}
return tile(Math.floor(x/24),Math.floor(y/24))}
c.onwheel=e=>{if(!d.open){e.preventDefault();cycle(Math.sign(e.deltaY))}};c.oncontextmenu=e=>{e.preventDefault();let a=point(e);if(a)walk(a.X,a.Y,!a.gate)};c.onpointermove=e=>mouse=e;c.onpointerleave=()=>mouse=null
c.onclick=e=>{let a=point(e);if(a)walk(a.X,a.Y,!a.gate)}
document.onkeydown=e=>{unlock();
let k=e.key.toLowerCase();if(d.open||e.ctrlKey||e.metaKey||e.altKey)return
if(Object.hasOwn(keys,k)){
e.preventDefault();if(e.repeat)return
route=[];target=null;mouse=null;face=dirs[keys[k]]
if(s.zone==5)return walk(s.x+face[0],s.y+face[1])
tap=k;held.push(k);return}
if(e.repeat)return
if(k==='p')return planner();if(k==='c')return craft();if(k==='l')return skillBook();if(k==='v')return shipping();if(k==='tab'){e.preventDefault();cycle(e.shiftKey?-1:1);return}if(k=='n')return social();if(k=='q')return quests();if(k=='e'&&s.zone!=5)return nearest();if(k==' '){e.preventDefault();stopWalk();let a=tile(wx()+face[0],wy()+face[1]);if(s.zone==5&&a)return walk(a.X,a.Y);useTile(a)}
else if(k=='i'||k=='b')inventory();else if(k=='m')atlas();else if(k=='j')journal();else if(k=='f')fullscreen();else if(k=='escape')stopWalk();else if(k==='0'&&buttons.length===10)buttons[9]();else if(+k>0&&+k<=buttons.length)buttons[+k-1]()}
document.onkeyup=e=>held=held.filter(k=>k!=e.key.toLowerCase())
let paused=false
window.onblur=()=>{stopWalk();paused=true;if(ac&&ac.state==='running')ac.suspend().catch(()=>{});save()}
window.onfocus=()=>{paused=false;if(ac&&ac.state==='suspended')ac.resume().catch(()=>{})}
window.onpagehide=save
