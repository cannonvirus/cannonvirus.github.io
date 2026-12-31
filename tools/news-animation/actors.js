// 허리 중심을 원점으로 삼는 상반신 원화다. 얼굴과 옷의 비율은 인물이 정하고 동작은 장면이 정한다.
const NewsActors = (() => {
  const ink = '#222039', ivory = '#fff9e8'
  const cast = {
    daon: { name:'다온', hair:'#39304e', light:'#65506a', skin:'#ffd6b4', shade:'#f6a483', coat:'#ffbe35', fold:'#ed902f', iris:'#955339', shine:'#ffbb53', gleam:'#94728a', blush:'#ffb199' },
    yun: { name:'윤', hair:'#273453', light:'#444f71', skin:'#f2ae79', shade:'#db805e', coat:'#328b88', fold:'#206569', iris:'#815133', shine:'#ffd774', gleam:'#6e82a5', blush:'#ed9169' },
    sora: { name:'소라', hair:'#8f3940', light:'#c35948', skin:'#ffcfaa', shade:'#ea9073', coat:'#f97753', fold:'#d0483c', iris:'#277678', shine:'#a4f0c4', gleam:'#ff9f71', blush:'#ffae95' },
    dam: { name:'담', hair:'#242742', light:'#414064', skin:'#ca805b', shade:'#ad6047', coat:'#98a6ff', fold:'#6175c8', iris:'#955035', shine:'#ffd278', gleam:'#686799', blush:'#e89374' }
  }

  function pens(g) {
    const paint = (shape, fill, width=0, edge=ink) => {
      if (fill) { g.fillStyle=fill; g.fill(shape) }
      if (width) { g.strokeStyle=edge; g.lineWidth=width; g.stroke(shape) }
    }
    const path = (d, fill, width=4, edge) => paint(new Path2D(d), fill, width, edge)
    const line = (d, width=3, color=ink) => path(d, null, width, color)
    function oval(x,y,w,h,fill,width=0,r=0) {
      const p=new Path2D()
      p.ellipse(x,y,w,h,r,0,2*Math.PI)
      paint(p,fill,width)
    }
    return {path,line,oval}
  }

  // 눈꺼풀은 눈매를 남긴 채 감기고 동공만 시선을 따라간다. 작은 기록 사진에서도 윗선과 빛점을 구별한다.
  function eye(g,id,side,pose) {
    const {glance=0,gaze=0,blink=0,smile=1}=pose
    const {iris,shine,shade}=cast[id], {line,oval,path}=pens(g)
    const round=id==='daon', keen=id==='sora', relaxed=id==='dam'
    const lid=relaxed?7:keen?9:round?12:10
    const look=side*glance, open=1-blink, lift=(smile-1)*6
    g.save()
    g.scale(side,1)
    // 눈썹, 눈꼬리와 아랫눈꺼풀의 각도를 따로 정한다.
    g.save()
    g.translate(0,-lid-8+gaze*2-lift+look*1.6)
    if(id==='yun') path('M-12 2Q-3 -7 12 -2Q4 -2 -9 6Z',ink,0)
    else if(keen) path('M-12 3Q1 -5 13 -2Q3 -3 -10 6Z',ink,0)
    else path('M-12 2Q0 -8 12 -1Q3 -3 -9 5Z',ink,0)
    g.restore()
    g.translate(0,3*blink-lift)
    if(open<.18) {
      line(smile>1?'M-11 2Q-3 -7 12 0':'M-11 0Q-2 8 12 -1',4)
    } else {
      g.scale(1,open)
      const socket=keen?'M-12 1Q-8 -12 14 -10Q13 11 0 11Q-11 11 -12 1Z':
        relaxed?'M-13 -3Q-6 -10 14 -7Q13 10 0 10Q-10 10 -13 -3Z':
        'M-13 0Q-10 -16 5 -12Q13 -10 13 -1Q12 13 0 13Q-11 13 -13 0Z'
      path(socket,'#fffaf0',0)
      g.save()
      g.clip(new Path2D(socket))
      g.translate(look*4.4,2.8*gaze-1)
      oval(0,0,9.6,13,ink)
      oval(0,4,7.7,7.3,iris)
      path('M-6 6Q1 11 6 5Q3 14 -5 9Z',shine,0)
      oval(0,-1.8,5.7,8.1,ink)
      oval(-3*side,-4,2.9,2.9,'#fffdf0')
      oval(4*side,5.6,1.4,1.4,'#fffdf0')
      g.restore()
      if(keen) path('M-14 3Q-11 -12 6 -12Q15 -11 19 -15L13 -6Q-6 -10 -14 3Z',ink,1.1)
      else if(relaxed) path('M-14 0Q-11 -13 15 -8L13 -4Q-7 -8 -14 0Z',ink,1)
      else path('M-14 2Q-12 -18 5 -14Q14 -13 15 -3Q7 -14 -4 -9Q-10 -6 -14 2Z',ink,1.5)
      if(keen||round) line('M11 -8Q14 -7 17 -10',2.4)
      line('M6 11L9 9',1.8,shade)
    }
    g.restore()
  }

  // 앞머리 실루엣으로 이마에 드리운 그늘과 밝은 머리카락의 방향을 맞춘다.
  function fringe(g,id,turn) {
    const {hair,light,gleam,shade,coat}=cast[id], {path,line,oval}=pens(g)
    const cut={
      daon:'M-84 5C-109 -57 -54 -115 10 -104Q79 -101 90 -29L96 -14L78 -18Q45 -22 26 -52Q28 -37 34 -31Q13 -30 3 -45Q-14 -20 -53 -13L-40 -26Q-61 -24 -63 7L-73 24Q-70 -4 -84 5Z',
      yun:'M-86 9Q-118 -14 -94 -36Q-102 -60 -76 -68Q-65 -99 -43 -89Q-8 -116 10 -93Q68 -113 79 -77Q110 -73 95 -46L101 -40Q93 -29 78 -33Q65 -16 41 -35Q17 -24 2 -40Q-17 -22 -44 -28L-34 -38Q-54 -35 -59 -13L-66 -17L-70 7Z',
      sora:'M-83 2C-98 -65 -40 -105 12 -98Q87 -95 89 -18L76 -9L65 -36L64 -20L42 -23Q31 -32 29 -48L26 -25Q11 -22 -17 -25L-22 -45L-24 -25L-43 -20L-45 -43L-55 -11L-60 -15Q-63 8 -54 34Q-72 22 -74 1Z',
      dam:'M-82 6Q-107 -12 -89 -38Q-106 -59 -81 -75Q-63 -111 -37 -100Q-15 -118 8 -102Q36 -121 54 -98Q89 -101 85 -72Q112 -60 89 -37Q85 -18 65 -12L68 -27Q45 -16 22 -23L28 -33Q-2 -22 -25 -42L-24 -30Q-43 -33 -53 -48Q-55 -17 -70 -5L-69 11Z'
    }[id]
    g.save()
    g.translate(6*turn,0)
    g.save()
    g.translate(0,6)
    g.clip(new Path2D('M-72 -63H75V-6L66 28H-71Z'))
    path(cut,shade,0)
    g.restore()
    path(cut,hair,id==='yun'?2.4:3.7)
    if(id==='daon'){
      path('M-80 -32Q-54 -94 -1 -92L-14 -83Q-3 -87 13 -85Q-18 -75 -43 -48L-41 -57Q-60 -52 -80 -32M29 -87Q70 -76 78 -41Q53 -71 29 -87',light,0)
      path('M-60 -55Q-47 -71 -31 -73L-39 -63L-46 -65ZM-28 -68L-19 -73L-24 -66Z',gleam,0)
      line('M-46 -27Q-7 -36 13 -76M60 -30Q35 -47 30 -66',2.2,light)
      line('M-76 -17L-57 -35M-70 -11L-53 -26',6,ink)
      line('M-76 -17L-57 -35M-70 -11L-53 -26',3.7,coat)
    } else if(id==='yun'){
      path('M-85 -46Q-66 -51 -65 -68Q-49 -90 -23 -73Q-43 -73 -45 -57Q-71 -63 -85 -46M-27 -81Q-10 -106 5 -89Q-8 -91 -13 -81M30 -84Q56 -99 70 -72Q58 -82 49 -73Z',light,0)
      path('M-64 -60Q-58 -76 -42 -72L-54 -66L-54 -60Z',gleam,0)
      line('M6 -53Q19 -68 38 -58M-33 -41Q-15 -40 -12 -50M68 -50Q75 -47 80 -56',3.6,light)
    } else if(id==='sora'){
      path('M-76 -29Q-61 -91 7 -88Q-22 -81 -39 -53L-41 -62L-50 -48L-54 -53ZM-25 -56Q-9 -81 12 -82Q4 -74 3 -55ZM22 -83Q59 -82 74 -43L63 -50L61 -45Q47 -70 22 -83',light,0)
      path('M-53 -60L-38 -71L-44 -60L-50 -56M-21 -61L-8 -67L-12 -61L-19 -57M37 -66L46 -61L52 -53Z',gleam,0)
      line('M-67 -38L-48 -52',12)
      line('M-67 -38L-48 -52',6,'#ffdb71')
      line('M-12 -47L-10 -33M38 -52L44 -34M-67 -14Q-70 5 -61 20',2.5,light)
    } else {
      path('M-55 -64Q-38 -94 -16 -77Q-28 -78 -33 -66ZM-10 -69Q5 -99 31 -81Q52 -91 67 -65Q48 -77 40 -64Q19 -76 -10 -69M18 -42Q31 -35 55 -49Q36 -25 18 -42',light,0)
      path('M6 -77L22 -81L15 -74L8 -74ZM39 -77L48 -75L45 -72Z',gleam,0)
    }
    g.restore()
  }

  function head(g, id, pose={}) {
    const {turn=.75, tilt=0, gaze=0, talk=0, smile=1}=pose
    const {hair,light,skin,shade,coat,blush}=cast[id], {path,line,oval}=pens(g)
    const bun=id==='daon', specs=id==='yun', bob=id==='sora', phones=id==='dam'
    const u=turn, x=30*u, chin=22*u, y=2*gaze
    g.save()
    g.lineJoin=g.lineCap='round'
    g.rotate(tilt)
    if(bun) {
      g.save()
      g.translate(-u*66,-101+21*Math.abs(u))
      path('M-39 18Q-57 -8 -31 -26Q-19 -49 9 -38Q41 -40 43 -11Q56 11 23 31L-15 39Z',hair)
      path('M-40 0Q-34 -32 -3 -32Q-20 -26 -22 -15Q-34 -13 -40 0M0 -31Q28 -34 34 -15Q15 -27 0 -21',light,0)
      line('M-24 10Q-8 -18 18 -17',3,light)
      path('M-37 15Q-58 -14 -65 4L-62 21L-43 23Q-55 31 -50 51Q-34 46 -29 25L7 20L-3 8Z','#ff7152',3.6)
      oval(-39,19,8,8,coat,3.2)
      g.restore()
    }
    if(bob) {
      path('M-98 1C-103 -81 -48 -109 1 -104C67 -105 100 -60 98 -2Q94 50 119 60Q112 69 94 68L103 83Q68 94 40 80L43 90Q3 99 -37 84L-59 91L-55 82Q-93 93 -112 74L-99 66L-116 57Q-97 47 -98 1Z',hair)
      path('M-89 -18Q-82 40 -106 57Q-85 62 -80 33Q-81 58 -91 73Q-64 66 -67 43L-70 -17M91 -7Q91 49 105 60Q88 64 83 44Q81 67 91 78Q62 73 63 42L73 -17Z',light,0)
    } else if(specs){
      path('M-86 21Q-110 10 -99 -12Q-116 -34 -95 -49Q-96 -72 -78 -75Q-75 -99 -49 -97Q-26 -119 -2 -102Q26 -123 51 -99Q86 -103 87 -73Q112 -55 93 -23L78 47Q-8 98 -78 48Z',hair)
    } else {
      oval(-3*u,-11,95,90,hair,4)
    }
    const face=`M-84 -19Q-83 -80 1 -81Q84 -80 84 -17L82 17C81 53 49 73 ${chin+9} 80Q${chin} 82 ${chin-10} 80C-57 72 -83 54 -84 17Z`
    path(face,skin)
    g.save()
    g.clip(new Path2D(face))
    g.scale(u<0?-1:1,1)
    path('M-91 -1L-67 -6C-72 38 -41 70 18 82L-72 80Z',shade,0)
    g.restore()
    for (const s of [-1,1]) {
      const ear=81*s+u*9, show=Math.min(1,Math.max(0,1.6-2.8*s*u))
      if(!show) continue
      g.save()
      g.translate(ear,18)
      g.scale(s*show,show)
      oval(0,0,16,19,skin,3.8)
      oval(-11,-1,9,16,skin)
      path('M-7 1Q-1 -12 8 -2Q2 -5 1 2L4 6Q-4 10 -7 1',shade,0)
      if (bun) {
        oval(2,16,5,5,coat,2.5)
        path('M2 19L8 27L2 34L-4 27Z',ivory,2.4)
      }
      g.restore()
    }
    fringe(g,id,u)
    const gap=34-6*u*u
    for (const s of [-1,1]) {
      const ex=x+s*gap, ey=11+y, w=1-.24*Math.max(0,s*u)
      g.save()
      g.translate(ex,ey)
      g.scale(w,1)
      oval(s*8,20,13,5.5,blush)
      if(bob||bun) for(let i=-1;i<=1;i++)line(`M${s*8+5*i} 18l-2 4`,1.7,shade)
      eye(g,id,s,pose)
      if (specs) {
        oval(0,0,24,22,'#fffce615',4)
        line('M-20 1Q-19 -14 -5 -17',2.4,'#ffdda1')
        line('M12 15Q19 10 20 2',2.2,'#ffbf42')
      }
      g.restore()
    }
    if (specs) {
      const left=24*(1-.24*Math.max(0,-u)),right=24*(1-.24*Math.max(0,u))
      line(`M${x-gap+left} ${y+8}Q${x} ${y+2} ${x+gap-right} ${y+8}`,3.7)
      line(`M${x-gap-left} ${y+7}L${-78+9*u} 6M${x+gap+right} ${y+7}L${78+9*u} 6`,3.7)
      oval(x-gap-left,7+y,3.3,3.3,'#ffe691',1.6)
    }
    g.save()
    g.translate(x,44+y)
    if(talk>.15) {
      g.scale(1,talk)
      path('M-12 -2Q0 1 12 -2Q10 15 0 15Q-10 15 -12 -2Z','#7a3444',3.5)
      path('M-7 10Q-2 5 7 9Q2 16 -7 10Z','#ff9679',0)
    } else {
      const a=(bob?6:specs?8:10)*smile
      line(`M-10 0Q0 ${a} 10 ${phones?-3:-1}`,3.2)
    }
    g.restore()
    if(phones) {
      g.save()
      g.scale(u<0?-1:1,1)
      line('M-86 10C-87 -53 -80 -105 0 -105Q49 -106 76 -71',20)
      line('M-86 10C-87 -53 -80 -105 0 -105Q49 -106 76 -71',11,'#66dfcd')
      line('M-71 -67Q-44 -113 14 -107',3,ivory)
      oval(-80,17,30,41,'#235468',4)
      oval(-86,16,26,34,'#70dfc5',3.6)
      oval(-87,17,19,26,'#3a9b9d',2.6)
      path('M-87 -1L-83 12L-74 17L-83 21L-87 34L-91 22L-100 17L-91 12Z',ivory,2)
      line('M-104 6Q-102 -5 -94 -9',3,ivory)
      g.restore()
    }
    g.restore()
  }

  // 손은 검지 끝(집을 때는 손잡이 중심)을 기준으로 그린다. 접촉점을 먼저 정하고 손목과 소매를 연결한다.
  const hands = {
    rest: {
      wrist:[-58,-13],
      outline:'M-66 -29Q-45 -44 -25 -39Q-5 -35 1 -13Q5 1 -3 2Q-7 3 -10 0Q-14 6 -22 2Q-28 7 -35 2L-60 0Z',
      fingers:'M-10 0Q-10 -12 -21 -19M-22 2Q-22 -10 -33 -15M-35 2Q-35 -6 -42 -10'
    },
    point: {
      wrist:[-78,12],
      outline:'M-91 -1Q-76 0 -62 -4Q-46 -13 -28 -8L-7 -8C3 -8 3 4 -6 5L-30 7Q-16 11 -24 20Q-21 28 -30 30Q-31 40 -51 34L-65 29L-87 30Z',
      fingers:'M-30 7Q-42 4 -41 13L-39 17M-24 20L-30 17Q-40 13 -38 23L-36 26M-30 30L-36 26Q-44 23 -45 30'
    },
    open: {
      wrist:[-77,12],
      outline:'M-91 0L-67 -6Q-54 -11 -47 -28Q-40 -36 -34 -29Q-31 -24 -39 -11L-12 -21Q-3 -23 -4 -15L-2 -14Q6 -12 0 -4Q6 1 -1 8L-8 14Q-6 19 -20 26Q-45 37 -65 28L-86 31Z',
      fingers:'M-4 -15L-28 -4M0 -4L-24 8M-8 14L-25 19'
    },
    grip: {
      wrist:[-61,9],
      outline:'M-76 -7L-60 -9L-43 -32Q-39 -38 -30 -36Q-25 -42 -16 -40L6 -35Q15 -33 14 -26Q13 -21 6 -22L-11 -23L3 -18Q12 -15 9 -8Q8 -3 0 -5L-17 -9L-27 -1Q-30 13 -16 15L2 14Q14 11 16 20Q17 27 6 30L-17 35Q-29 38 -47 29L-73 26Z',
      fingers:'M-11 -23L-21 -26L-31 -17M-30 -36L-42 -20M-17 -9L-26 -13L-35 -6M-27 -1Q-38 4 -36 16'
    },
    mouse: {
      wrist:[-75,-3],
      outline:'M-90 -20Q-67 -17 -56 -27Q-31 -46 -4 -28L11 -12Q14 -3 5 0L-3 0Q-7 8 -20 4Q-42 21 -80 14Z',
      fingers:'M5 0Q-4 -12 -17 -15M-3 0Q-17 -12 -27 -8M-20 4Q-33 -3 -39 0'
    }
  }

  // 어깨, 팔꿈치와 손목을 지나는 곡선을 따라 소매의 안팎과 접히는 주름을 한꺼번에 그린다.
  function sleeve(g, id, shoulder, elbow, wrist) {
    const {coat,fold}=cast[id], {line,path,oval}=pens(g)
    const [sx,sy]=shoulder, [ex,ey]=elbow, [wx,wy]=wrist
    const b=Math.atan2(wy-ey,wx-ex)
    const a=Math.atan2(ey-sy,ex-sx)
    // 어깨에서 팔꿈치까지는 둥글게 부풀고 소맷단에서는 손목 폭으로 좁아진다.
    function offset(x,y,angle,r) { return [x-Math.sin(angle)*r,y+Math.cos(angle)*r] }
    const top=r=>offset(sx,sy,a,r)
    const bend=r=>offset(ex,ey,b,r)
    const fore=r=>offset((ex+wx)/2,(ey+wy)/2,b,r)
    const end=r=>offset(wx,wy,b,r)
    const arm=r=>offset((sx+ex)/2,(sy+ey)/2,a,r)
    const side=`Q${arm(36)} ${offset(ex,ey,a,30)}Q${bend(34)} ${fore(30)}L${end(20)}`
    const outline=`M${top(28)}${side}L${end(-20)}Q${fore(-31)} ${bend(-28)}Q${arm(-27)} ${top(-28)}A28 28 0 0 0 ${top(28)}Z`
    path(outline,coat,4)
    g.save()
    g.clip(new Path2D(outline))
    path(`M${top(25)}Q${arm(21)} ${offset(ex,ey,a,16)}Q${bend(27)} ${fore(18)}L${end(14)}L${end(43)}L${bend(54)}L${offset(ex,ey,a,54)}L${top(44)}Z`,fold,0)
    line(`M${top(20)}Q${arm(18)} ${arm(23)}`,3,'#fff6da71')
    g.restore()
    g.save()
    g.translate(ex,ey)
    g.rotate(b)
    const length=Math.hypot(wy-ey,wx-ex)
    if (length>53) path('M-9 -8Q0 -20 23 -18L10 -15L15 -12Q4 -14 -9 -8',fold,0)
    g.translate(length,0)
    const cuff=id==='dam'?fold:ivory
    path('M-20 -25Q-9 -29 6 -21L6 20Q-7 25 -20 26Z',cuff,3.5)
    path('M-18 12L4 9V18L-18 24Z','#34274d23',0)
    if(id==='sora'||id==='dam') line('M-13 -23V23M-6 -22V21',2.6,id==='dam'?ivory:coat)
    else oval(-7,10,3.8,3.8,coat,1.8)
    g.restore()
  }

  function person(g, id, x, y, size=1, pose={}) {
    const {lean=0, drop=0, turn=.75, mirror=false, elbow=[-78,-21],
           hand='rest', tip=[50,-1], angle=0, nod=0} = pose
    const colors=cast[id], {coat,fold,skin,shade}=colors, {line,path,oval}=pens(g)
    const neck=-148+drop, shoulder=neck+30
    g.save()
    g.translate(x,y)
    g.scale(mirror?-size:size,size)
    g.lineJoin=g.lineCap='round'
    // 뒷소매와 몸판은 같은 목선에서 시작해 허리와 만난다.
    path(`M${lean+32} ${neck+12} Q${lean+89} ${neck+22} 93 -35Q103 -4 74 0H41Z`,fold)
    path(`M-79 0 Q-72 -46 ${lean-72} ${shoulder+24} Q${lean-74} ${neck+6} ${lean-23} ${neck} H${lean+21} Q${lean+71} ${neck+9} ${lean+73} ${shoulder+29} Q75 -47 76 0Z`,coat)
    path(`M-75 -1L${lean-52} ${shoulder+14} Q${lean-34} -32 55 -1Z`,fold,0)
    g.save()
    g.translate(lean,neck)
    path('M-20 -47H21L24 9Q3 36 -23 11Z',skin)
    path('M-19 -30L19 -26L18 -2L-18 -10Z',shade,0)
    if (id==='daon'||id==='yun') {
      path('M-25 -3L0 17L-18 40L-45 11ZM24 -3L0 17L20 40L42 11Z',ivory,3.6)
      line(`M0 18L${-lean} ${-neck}`,3)
      if(id==='daon'){
        for (const v of [52,80,108]) if (v+neck<-10) oval(9-lean*(v-18)/(-neck-18),v,4,4,ivory,2.5)
        path('M-3 19L-26 36L-35 19Q-28 12 -3 19M3 19L26 36L35 19Q28 12 3 19','#ff7550',3)
        oval(0,21,7,7,fold,3)
      } else {
        g.save()
        g.rotate(Math.atan2(lean,-neck-18))
        path('M-6 23L-13 97L0 111L13 97L6 23Z','#264d62',3)
        path('M-8 54L9 40L10 49L-9 64ZM-10 75L10 58L11 62L-11 80Z','#ffc358',0)
        g.restore()
        path('M-10 16H10L6 29H-6Z','#385574',3)
      }
    } else if (id==='sora') {
      path('M-33 3Q0 24 31 3L39 14Q1 49 -39 15Z',ivory,3.6)
      line('M-25 15Q0 32 25 15',3,coat)
      path('M32 46L59 43L62 67L50 76L34 70Z',fold,2.7)
      line('M35 52L56 50',3,ivory)
    } else {
      path('M-54 15Q-77 -12 -23 -12Q-17 9 4 14Q19 4 21 -10Q48 -14 53 10L16 30L2 22Q-23 39 -54 15Z',fold,4)
      line('M-8 27L-4 68M15 30L18 61',4,ivory)
      line('M-4 65V72M18 58V65',6)
      path('M39 44L43 54L52 58L43 62L40 72L36 62L27 58L36 54Z','#9bf9da',2.6)
    }
    g.restore()
    g.save()
    g.translate(lean*1.09+turn*6,neck-85+nod)
    head(g,id,pose)
    g.restore()

    const shape=hands[hand], [dx,dy]=shape.wrist
    const wrist=[tip[0]+dx*Math.cos(angle)-dy*Math.sin(angle),tip[1]+dx*Math.sin(angle)+dy*Math.cos(angle)]
    g.save()
    g.translate(...tip)
    g.rotate(angle)
    path(shape.outline,skin)
    g.save()
    g.clip(new Path2D(shape.outline))
    path('M-73 13Q-35 30 -7 12L8 30L-27 47H-80Z',shade,0)
    g.restore()
    line(shape.fingers,3)
    g.restore()
    sleeve(g,id,[lean-52,shoulder+8],elbow,wrist)
    g.restore()
  }

  // 키 사이의 몸 전체 자세를 계산한다. 물건에 닿는 키는 장면의 상태가 변하는 시각과 공유한다.
  function between(t, keys) {
    if (t<=keys[0][0]) return keys[0].slice(1)
    const i=keys.findIndex(([at])=>at>=t)
    if (i<0) return keys.at(-1).slice(1)
    const [a,...from]=keys[i-1], [b,...to]=keys[i]
    const z=(t-a)/(b-a), f=z*z*(3-2*z)
    return from.map((x,k)=>x+(to[k]-x)*f)
  }
  function blink(t, ...times) {
    return Math.max(0,...times.map(at=>1-Math.abs(t-at)/.1))
  }
  // 다른 글의 삽화에도 옮길 수 있는 짧은 동작이다. 이 자리의 원점은 512px 정사각형 안에 둔다.
  function sample(g, id, t) {
    const intro=between(t,[[0,0],[.46,0],[.96,1],[2.22,1],[2.87,0]])[0]
    const reach=between(t,[[0,0],[.61,0],[.97,.43],[1.36,1],[1.94,1],[2.28,.51],[2.69,0]])[0]
    const actions={
      daon:['point',.04,234,-112,54,-48,48,.16],
      yun:['open',-.29,181,-143,15,-42,27,-.08],
      sora:['grip',-.18,199,-150,47,-65,43,.08],
      dam:['rest',0,111,-32,-20,-33,20,.12]
    }
    const [gesture,angle,x,y,ex,ey,lean,tilt]=actions[id]
    const sweep=id==='sora'?between(t,[[0,0],[1.38,0],[1.9,47]])[0]*reach:0
    const nod=id==='dam'?between(t,[[0,0],[1.12,0],[1.39,17],[1.72,0],[1.95,12],[2.2,0]])[0]:0
    const hand=reach>.16?gesture:'rest'
    const arc=4*reach*(1-reach)
    const waving=id==='yun'
    person(g,id,201,444,1.13,{
      turn:.09+.79*intro,glance:intro,tilt:tilt*reach+nod*.009,lean:lean*reach-sweep*.3,
      drop:(waving?-4:8)*reach+nod*.7,nod:nod*.3,blink:blink(t,.57,2.55),
      smile:1+reach*.25,talk:waving?between(t,[[0,0],[.91,0],[1.16,1],[1.37,0],[1.6,1],[1.91,0]])[0]:0,
      elbow:[-77+(ex+77)*reach-sweep*.72,-31+(ey+31)*reach],
      hand,tip:[49+(x-49)*reach-sweep,-1+(y+1)*reach-arc*25],angle:angle*reach
    })
  }
  return {cast, head, person, between, blink, sample}
})()
