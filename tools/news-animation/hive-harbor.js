// 하이브의 덱과 작업자들을 야간 항구로 옮겨 그린다.
const navy='#101733',beam='#ffc34c',honey='#ffa337',ice='#99ece9',aqua='#4eddd2',paperWhite='#fff9e5',ruby='#ed6250';
function hex(x,y,r,fill,stroke,w){
 let p=new Path2D
 for(let i=0;i<6;i++)p.lineTo(x+r*cos(i*PI/3),y+r*sin(i*PI/3))
 p.closePath();paint(p,fill,stroke,w)
}
function monitor(fn){at(0,35,.938,0,fn)}
function nightDesk(){
 R(0,0,W,H,0,'#625583')
 for(let i=0;i<24;i++)seg(i*49,0,i*49,595,'#494775',3)
 R(0,559,W,175,0,'#604164',K,5)
 R(0,565,W,34,0,'#966080')
 for(let j=0;j<39;j++){let x=j*211%1148-41,y=590+13*j%109;seg(x,y,x+15+j*193%138,y,'#85517b',2)}
 O(463,624,460,35,'#362844')
 P('M350 552H515L545 628H316Z','#7882a2',K,4)
 P('M350 578H515L532 609L337 600Z','#434568')
 R(281,615,306,22,9,'#adb4c7',K,4);seg(295,620,567,620,'#e1e5e9',3)
 monitor(()=>{
 R(14,16,856,584,35,'#6f7797',K,5)
 R(14,12,852,575,32,'#151832','#9197b0',4)
 R(32,31,816,537,21,'#212759',K,5)
 inside(box(33,32,814,535,19),()=>{
 R(26,30,830,547,0,grad(0,30,0,557,'#161b48','#353776','#936092'))
 for(let j=0;j<94;j++){let x=(j*311)%793+41,y=(j*197)%382+58;C(x,y,1+j%3*.54,['#bbb6f1','#787dc4','#e3d5ee'][j%3])}
 for(let [x,y,s] of [[75,143,9],[701,134,8],[734,211,14],[560,218,9],[302,289,10],[618,398,8],[266,394,6],[780,394,12]])star(x,y,s,'#ffe4ad')
 for(let i=0;i<13;i++)for(let j=0;j<5;j++)if(i<4||j>1||i>9)hex(39+70*i,163+81*j+(i%2?40:0),43,null,'#ada3d027',2)
 P('M22 436L170 368L265 423L395 302L458 358L500 336L618 430L773 294L869 386V560H0Z','#4c4988')
 P('M16 436L170 368L136 406L168 399L129 426Z M300 389L396 302L373 349L414 344L351 383L366 366Z M650 405L773 294L760 334L780 324L701 407Z','#b177a0')
 for(let j=0;j<31;j++){let x=25+j*28,y=417+(j*23)%70;R(x,y,30,140,0,'#303467');if(j%4===0)seg(x+10,y,x+10,y-36,'#303467',4)
 for(let i=0;i<4;i++)if((j+i)%4)R(x+4,y+10+12*i,j%3?9:17,5,1,j%2?'#db96a6':'#777dd0')}
 R(25,506,831,65,0,'#252951')
 for(let i=0;i<35;i++)seg((i*131)%841,515+(i*81)%50,(i*131)%841+9+i%7*5,515+(i*81)%50,'#686295',3)
 // 물결을 따라 항구의 야경을 이어 준다.
 P('M21 507Q96 483 175 515T385 508L492 581H12Z','#161f42')
 P('M653 576Q768 490 867 508L861 576Z','#161f42')
 })
 R(369,23,142,43,[0,0,19,19],'#11152b')
 C(440,43,10,'#060e20','#424767',2);C(440,43,4,'#3d739c');C(443,40,2,'#b6dbff')
 C(472,43,3,'#6fe9b4')
 T(73,78,'하이브',42,ivory,'left')
 T(807,76,'예시',31,'#dad8fb','right')
 })
 // 키캡 높이와 모서리 조명
 P('M148 631L507 631 572 699H112Z','#727999',K,4)
 for(let j=0;j<4;j++)for(let i=0;i<12;i++){
 let x=156+i*29+i*j*2-j*8,y=638+17*j
 R(x,y,25+2*j,16,4,'#42405d',K,2);R(x+1,y-2,23+2*j,12,3,i===11?'#f8a05a':i%5?'#b2bddd':'#788ab4',K,1.8);seg(x+6,y+2,x+14,y+2,'#ede7da',2)
 }
 R(262,684,173,20,5,'#e0d9e1',K,2)
 // 책상 위 다육 식물
 for(let i=0;i<8;i++){let a=i*.46-1.52
 at(47,607,.94,a,()=>{P('M0 15Q-42 -45 0 -116Q39 -69 0 15Z',i%2?'#348587':'#54b7a1',K,3.5);L('M0 0Q-15 -63 1 -103','#91d7b0',3)})}
 P('M-8 601H107L89 700H5Z','#cd664f',K,4);R(-9,598,117,27,6,'#ff9a60',K,4);P('M3 634L94 634L83 665H10Z','#e57857')
 for(let i=0;i<5;i++)P('M'+(1+19*i)+' 641l10 16 9 -16Z','#ffd277')
}
// 총괄 에이전트가 두 작업을 나눈다. 신호등이 켜질 때만 카드가 나온다.
function bee(x,y,s,color,chief,t,action){
 at(x,y,s,0,()=>{
 let wing=action*.47*sin(t*26),shut=blink(t,1.26+(chief?.58:0),5.51)
 for(let i of [-1,1]){
 at(i*32,-4,i,.23*i+i*wing,()=>{
 P('M0 17Q33 -71 67 -37Q90 -10 0 22Z','#cfebff',K,4)
 P('M0 10Q49 -15 57 8Q65 36 0 24Z','#8ac3ee',K,4)
 L('M9 10L50 -29 M23 11L43 11','#5088cb',2.8)
 },1)
 }
 O(0,31,42,37,color,K,4)
 P('M-41 31Q1 49 42 31L39 47Q0 63 -39 47Z',K)
 P('M-13 65L1 80L16 64Z',beam,K,3)
 for(let u of [-1,1]){
 seg(21*u,-35,38*u,-59,K,8);seg(21*u,-35,38*u,-59,'#7181ab',3);C(u*38,-59,9,color,K,4)
 }
 R(-64,-43,128,85,39,color,K,5)
 L('M-52 -19Q-43 -34 -25 -34H14',ivory,4)
 R(-51,-27,102,57,26,'#101d38',K,3)
 L('M-39 -10Q-33 -20 -25 -20','#48517b',4)
 for(let i of [-1,1]){
 O(i*20,0,6,2+10*shut,chief?beam:ice);C(i*36,10,4,'#fa8466')
 O(i*42,38-6*action,14,13,ivory,K,4)
 }
 L('M-7 11Q0 18 7 11',ivory,3)
 if(chief){P('M-22 -40L-29 -66L-11 -55L0 -74L12 -55L29 -66L22 -40Z',beam,K,4);star(0,-53,5,'#fff7c8')}
 })
}
function gear(x,y,s,angle,c){
 at(x,y,s,0,()=>{
 for(let j=0;j<8;j++)at(0,0,1,j*PI/4+angle,()=>R(-7,-34,14,18,2,c,K,3))
 C(0,0,26,c,K,3);C(0,0,11,'#162c53',K,3);L('M-14 -10Q-8 -20 5 -18',ivory,3)
 })
}
function brush(t,x,y,angle){
 at(x,y,1,angle,()=>{
 R(-6,-57,12,74,6,'#f98754',navy,3)
 R(-9,8,18,20,3,'#afdfdd',K,3)
 P('M-9 27Q-24 36 -9 59Q-7 51 3 49Q22 42 8 27Z',aqua,K,4)
 L('M-4 34Q-10 36 -7 45',ivory,3)
 })
}
function pulseWire(d,col,progress,base=false){
 if(base){L(d,'#111937',14);L(d,'#414f79',7);dash(d,'#7589ac',2.5,[4,11]);return}
 if(progress<=0||progress>=1)return
 let s=document.createElementNS('http://www.w3.org/2000/svg','path');s.setAttribute('d',d)
 let l=s.getTotalLength()
 dash(d,col+'77',6,[progress*l+.1,l*2]);let pt=s.getPointAtLength(progress*l);C(pt.x,pt.y,19,col+'37')
 for(let i=6;i>=0;i--){let o=s.getPointAtLength(Math.max(0,l*progress-i*7));C(o.x,o.y,(7-i)*1.78,col)}
 let o=s.getPointAtLength(l*progress);C(o.x,o.y,6,ivory)
}
const wires=[
 'M405 106H258Q210 106 191 146L164 201',
 'M400 107H146Q65 106 65 192V366Q65 415 131 415',
 'M204 214H251Q296 214 296 267V447Q296 503 355 503',
 'M199 412H230Q266 411 266 460V490Q266 531 345 531'];
function hubs(){
 for(let i of [1,0,2,3])pulseWire(wires[i],beam,0,true)
 for(let y of [212,414]){
 hex(164,y+8,99,'#0d1833',K,4)
 hex(164,y,99,'#2f446c','#6872a2',4)
 hex(164,y,87,'#172551','#0f1c38',3)
 for(let j=0;j<6;j++){let a=j*PI/3;C(164+91*cos(a),y+91*sin(a),4,'#859fc8',K,2)}
 }
 R(330,462,477,82,20,'#18233e',K,5)
 R(341,469,455,39,13,'#050c27','#485980',3)
}
function dispatch(t){
 let first=pulse(t,.77,1.05,2.04,2.24),second=pulse(t,1.14,1.39,1.85,2.16)+pulse(t,4.79,5.02,5.63,5.82)
 ;[e(t,.25,1.14),e(t,.52,1.57),e(t,1.61,2.44),e(t,5.13,5.84)].forEach((p,i)=>pulseWire(wires[i],i%2?aqua:beam,p))
 bee(440,108,.65,beam,true,t,pulse(t,0,.27,1.24,1.5))
 bee(161,208-7*first,.7,beam,false,t,first)
 bee(161,413-8*second,.69,'#53d8ce',false,t,second)
 let turn=t>=4.91?0:2.45*e(t,.97,2.07)+(5*PI/4-2.45)*e(t,4.09,4.91)
 gear(211,252,.9,-turn,honey)
 gear(229,226,.5,2*turn,'#ffe499')
 let a=second*sin(t*15)
 brush(t,211-7*a,448-7*second,.37+.33*a)
 if(second>0) L('M146 497q9 -24 19 -9t19 -4',aqua,6*second)
 for(let j=0;j<3;j++)star(208+24*j,407+26*abs(j-1),10*pulse(t,4.99+.1*j,5.27+.06*j,5.43+.06*j,5.86),ice)
 for(let [i,y,p,c] of [[0,146,lin(t,.89,1.44),beam],[1,354,lin(t,1.25,1.87),aqua]])burst(164,y+50,80,p,c,6)
}
function tray(t){
 let a=pulse(t,2.17,2.53,4.34,4.67),b=pulse(t,5.6,5.88,10.67,11.03)
 R(328,483,481,75,17,'#0d102f',K,4)
 R(328,480,481,67,17,'#50649a',K,4)
 R(338,490,461,47,11,'#22335d',K,2)
 for(let j=0;j<3;j++){
 R(368+j*19,501,9,24,4,(a||b)?(a?beam:aqua):'#4a5986')
 R(719+j*19,501,9,24,4,(a||b)?(a?beam:aqua):'#4a5986')
 }
 T(570,512,'덱',37,ivory)
 for(let x of [470,668])seg(x-35,514,x+35,514,'#4a5f89',3)
}
function moon(x,y,s){
 at(x,y,s,-.27,()=>{
 P('M18 -44C-10 -15 9 21 42 18C17 70 -61 41 -46 -16Q-30 -54 18 -44Z','#ffdb62',navy,3)
 P('M-36 2Q-34 30 -1 38Q-32 41 -36 2','#ee8e39')
 star(29,-15,13,ivory);star(49,1,6,ice)
 })
}
function choices(selected,full){
 R(358,188,421,320,20,'#c18f61',K,4)
 R(358,182,421,320,20,paperWhite,K,4)
 R(358,182,421,72,[20,20,0,0],beam,K,4)
 if(full)T(569,217,'결정 카드',42)
 for(let x of [383,722]){hex(x+13,216,16,'#ffe692','#734835',2);C(x+13,216,5,'#a76a33')}
 R(381,275,173,171,15,'#b8e3e9',K,3)
 R(583,275,172,171,15,'#263261',selected?aqua:K,selected?8:3)
 for(let j=0;j<10;j++)at(468,359,1,j*TAU/10,()=>{seg(0,-54,0,-65,K,10);seg(0,-54,0,-65,beam,5)})
 C(468,359,42,'#eb8d39',K,4);C(468,354,38,'#ffcf49')
 L('M443 349Q448 327 471 327',ivory,5)
 for(let i=0;i<10;i++)C(602+i*53%136,288+i*67%137,2,'#90a2d1')
 moon(669,359,1.2)
 if(selected){C(739,294,26,aqua,K,3);tick(739,294,22,navy)}
}


function lightHouse(){
 R(0,0,388,211,0,grad(0,0,0,150,'#131844','#39367f','#cf6f85'))
 for(let i=0;i<38;i++)C(9+i*177%378,5+i*53%119,.9+i%3*.4,i%3?ice:ivory)
 for(let [x,y,r] of [[37,43,7],[84,77,5],[238,45,7],[368,63,4],[110,22,5]])star(x,y,r,ivory)
 moon(305,68,.88)
 P('M0 117L47 80L80 108L99 100L144 128L224 136L283 113L306 128L363 95L393 121V150H0Z','#343057')
 P('M48 80L21 115L56 97L72 104Z M363 95L345 122L367 105L383 116Z','#865396')
 R(0,135,388,100,0,'#24609a')
 for(let i=0;i<40;i++){let x=(i*61)%380,y=140+(i*37)%70;seg(x,y,x+12+i%22,y,i%4?'#5a9bb7':'#172a64',2.5)}
 for(let i=0;i<10;i++){let y=140+i*7,r=29*(1-i/15);seg(303-r+9*sin(i*3),y,301+r+7*cos(i*2),y,i%3?'#ffd870':'#ffeaae',3)}
 P('M-5 149L32 141L72 118L135 120L185 146L215 151L242 180L213 185L217 201L155 212H-5Z','#171e3d')
 P('M44 153L71 118L140 120L185 146L131 135L106 158L84 152L23 171Z','#414076')
 P('M96 191L147 154L185 155L162 163L142 179Z M200 172L214 160L227 175Z','#2c3555')
 P('M145 52L388 97V137L142 62Z','#ffd36f59')
 P('M142 53L374 108L143 59Z','#ffd875')
 P('M87 129L102 54H140L153 133Z',paperWhite,navy,3)
 P('M92 100L146 81L149 101L88 121Z M99 69L136 56L142 66L96 83Z',ruby,navy,2)
 P('M90 128L102 63H112L108 128Z','#482f5d62')
 R(116,108,12,19,5,navy)
 R(92,48,57,18,3,ruby,navy,3)
 R(103,33,34,26,1,'#ffe46a',navy,3)
 seg(111,36,111,54,navy,2);seg(129,36,129,54,navy,2)
 P('M94 32L120 13L146 32Z',ruby,navy,3);seg(120,6,120,16,navy,4);C(120,7,4,beam)
 R(153,113,29,25,1,ivory,navy,2)
 P('M148 113L165 96L188 113Z',ruby,navy,3)
 R(162,119,9,12,0,beam,navy,2)
 for(let j=0;j<3;j++)P('M'+(32+j*18)+' 140l12 -42 14 42Z',navy)
 L('M264 118q9 -6 17 0q5 -6 11 -4 M217 97q9 -4 15 0q4 -6 11 -5',navy,2)
 P('M-2 210L-2 184L50 167L69 187L120 196L143 211 M232 211L265 192L298 202L335 180L397 150V211Z',navy)
}
function screenArt(){
 inside(box(374,257,389,210,12),()=>at(374,257,1,0,lightHouse))
 R(374,257,389,210,12,null,navy,4)
}
function report(full){
 R(353,178,431,326,19,'#76bdb2',K,4)
 R(353,172,431,326,19,paperWhite,K,4)
 R(353,172,431,67,[19,19,0,0],'#77e0ca',K,4)
 if(full)T(569,206,'결과 확인',42)
 R(378,190,36,28,3,null,K,3);P('M382 215L393 203L400 211L405 207L412 215Z',K);C(404,198,4,K)
 screenArt()
}
function lens(x,y,s){
 if(s<=.01)return
 at(x,y,s,0,()=>{
 seg(38,43,101,109,navy,28);seg(45,50,101,109,'#f57949',18);seg(56,57,95,98,'#ffbc5c',5)
 seg(40,46,53,60,'#b9cfcc',19)
 C(0,2,68,'#182441',navy,5);C(0,0,64,'#ffc358',navy,3)
 inside(oval(0,0,56),()=>{
 R(-61,-61,122,122,0,navy)
 at(-x*1.26,-y*1.26,1.26,0,screenArt)
 C(0,0,57,'#a1f5fc17')
 })
 C(0,0,56,null,navy,3)
 L('M-44 -13Q-40 -34 -20 -42','#f6fffad5',5);C(-9,-46,3,ivory)
 })
}
const chooseAt=3.75
function scene(t){
 if(t>=11.3)t=0
 K=navy
 layer('night',nightDesk);monitor(()=>{
 layer('ports',hubs)
 dispatch(t)
 let press=pulse(t,3.65,chooseAt,3.85,4.0),chosen=t>=chooseAt
 let decision=e(t,2.25,2.92)-e(t,4.24,4.67),result=e(t,5.78,6.57)-e(t,10.31,11)
 inside(box(329,158,482,336),()=>{
 if(decision>0)at(0,Math.round((1-decision)*314),1,0,()=>choices(chosen,decision>.22))
 if(result>0)at(0,Math.round((1-result)*321),1,0,()=>report(result>.19))
 })
 tray(t)
 burst(668,355,66,lin(t,chooseAt,4.29),beam,10)
 let q=e(t,4.44,5.22)
 if(q>0&&q<1){
 let s=sin(q*PI)
 moon(mix(666,210,q),mix(388,420,q)-12*s,.79*s)
 }
 let [x,y]=track(t,[[0,785,367],[2.71,785,367],[3.14,496,382,29],[3.24,496,382],[3.63,666,361,18],[3.91,666,361],[4.52,792,403,-6],[5.97,792,403],[6.76,679,326,15],[7.11,679,326],[7.81,485,304,3],[8.11,494,309],[10.2,494,309],[10.62,788,331,-9],[10.98,785,367]])
 let magnify=pop(t,6.66,7.14)-e(t,10.2,10.4)
 if(magnify<.42)cursor(x,y,press)
 lens(x,y,magnify)
 })
 R(572,649,405,82,40,'#302945',K,3)
 operator(t)
}

// 손은 마우스를 잡은 채 움직인다. 눌리는 시점에 맞춰 검지와 손목 높이를 바꾼다.
function operator(t) {
 const {between,person,blink}=NewsActors
 const [x]=between(t,[[0,701],[2.7,701],[3.17,630],[3.26,630],[3.65,676],[3.93,676],
   [4.41,701],[6,701],[6.77,674],[7.11,674],[7.83,613],[10.2,613],[10.83,701]])
 const [lean,drop,tilt,gaze]=between(t,[
   [0,0,0,-.09,-1],[.72,0,0,-.09,-1],[1.69,9,6,.11,.9],[2.27,9,6,.11,.9],
   [2.79,15,10,.06,.51],[3.2,34,18,.15,.6],[3.64,25,13,.11,.44],
   [chooseAt,27,16,.14,.48],[4.4,6,4,.07,.5],[5.93,6,4,.07,.5],
   [6.64,21,12,.09,.28],[7.23,20,11,.07,.17],[7.83,8,-2,-.05,-.4],
   [8.23,5,-4,-.06,-.33],[10.28,5,-4,-.06,-.33],[11.12,0,0,-.09,-1]
 ])
 const click=pulse(t,3.65,chooseAt,3.85,4)
 const lift=pulse(t,3.4,3.6,3.62,chooseAt)+pulse(t,3.85,3.97,4,4.2)
 const top=655+click*7
 O(x+70,697,88,12,'#251a38')
 at(x,top,1,0,()=>{
   P(`M0 ${36-click*7} Q9 -8 71 -6 Q133 -5 136 ${36-click*7} Q73 ${53-click*7} 0 ${36-click*7}Z`,'#a3d5e2',K,5)
   L('M12 29Q15 14 35 8','#faf6eb',4)
   seg(54,1,51,13,K,5)
 })
 const scale=1.34
 person(g,'dam',967,702,scale,{mirror:true,turn:.9,lean,drop,tilt,gaze,glance:.85,
   smile:t>7.29&&t<8.21?1.35:.74,blink:blink(t,1.31,4.8,7.7,10.58),
   talk:pulse(t,7.3,7.51,7.64,7.79),hand:'mouse',angle:-.06,
   tip:[(967-x-33)/scale,(top+8-6*lift-702)/scale],
   elbow:[(701-x)*.44+lean*.38,-35-drop*.21]})
}
