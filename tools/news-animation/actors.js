// 허리 중심을 원점으로 삼는 상반신 원화다. 얼굴과 옷의 비율은 인물이 정하고 동작은 장면이 정한다.
const NewsActors = (() => {
  const ink = '#222039', ivory = '#fff9e8'
  const cast = {
    daon: { name:'다온', hair:'#39304e', light:'#65506a', skin:'#ffd6b4', shade:'#f6a483', coat:'#ffbe35', fold:'#ed902f' },
    yun:  { name:'윤', hair:'#273453', light:'#444f71', skin:'#f2ae79', shade:'#db805e', coat:'#328b88', fold:'#206569' },
    sora: { name:'소라', hair:'#8f3940', light:'#c35948', skin:'#ffcfaa', shade:'#ea9073', coat:'#f97753', fold:'#d0483c' },
    dam:  { name:'담', hair:'#242742', light:'#414064', skin:'#ca805b', shade:'#ad6047', coat:'#98a6ff', fold:'#6175c8' }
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

  // 양쪽 눈은 얼굴의 같은 좌표계에 둔다. 옆을 볼 때도 볼의 윤곽에 코를 덧대지 않는다.
  function head(g, id, pose={}) {
    const { turn=.75, tilt=0, glance=0, gaze=0, blink=0, talk=0, smile=1 } = pose
    const {hair,light,skin,shade,coat} = cast[id], {path,line,oval}=pens(g)
    const bun=id==='daon', specs=id==='yun', bob=id==='sora', phones=id==='dam'
    const u=turn, x=32*u, cheek=15*u, y=gaze*3
    g.save()
    g.lineJoin=g.lineCap='round'
    g.rotate(tilt)
    if (bun) {
      g.save()
      g.translate(-u*70,-102+25*Math.abs(u))
      oval(0,0,42,39,hair,4)
      path('M-32 1Q-30 -34 7 -28Q-15 -24 -32 1',light,0)
      line('M-36 22Q-9 0 31 18',11,ink)
      line('M-36 22Q-9 0 31 18',5,'#ff8751')
      g.restore()
    }
    if (bob) {
      path('M-95 -13C-98 -78 -45 -105 1 -103C62 -101 91 -66 96 -8Q97 54 116 62Q104 71 89 70L98 80Q62 94 37 80H-48Q-81 92 -106 78L-93 71Q-109 71 -117 61Q-97 57 -95 -13Z',hair)
      line('M-98 54Q-86 42 -89 14M90 36Q91 51 99 58',5,light)
    } else if (specs) {
      path('M-84 14Q-113 -2 -92 -25Q-113 -59 -78 -69Q-78 -99 -46 -94Q-14 -129 14 -104Q52 -126 68 -90Q108 -92 96 -53Q118 -31 91 -5L73 51Q-5 97 -78 51Z',hair)
    } else {
      oval(-3*u,-11,96,91,hair,4)
    }
    path(`M-84 -19Q-83 -83 1 -81Q84 -80 84 -17L84 20C84 63 51 78 ${cheek} 81C-46 81 -83 65 -84 17Z`,skin)
    for (const s of [-1,1]) {
      if (s*u>.45) continue
      const ear=81*s+u*9
      oval(ear,19,16,19,skin,3.8)
      oval(ear-s*11,18,9,16,skin)
      line(`M${ear+s*6} 19q${-s*6} -9 ${-s*10} 2`,3,shade)
      if (bun) oval(ear+s*2,35,6,6,coat,2.8)
    }
    g.save()
    g.translate(7*u,0)
    if (bun) {
      path('M-86 4C-115 -64 -55 -108 2 -104C53 -104 94 -66 86 -14Q57 -13 27 -39Q16 -28 -2 -28L7 -43Q-25 -12 -61 -12L-72 8L-75 -2Z',hair)
      path('M-72 -45Q-53 -90 -3 -85Q-38 -77 -72 -45M23 -78Q57 -71 69 -47Q45 -69 23 -78',light,0)
      line('M-69 -22l17 -15M-59 -17l17 -14',5,coat)
    } else if (specs) {
      path('M-87 5Q-112 -45 -73 -68Q-45 -107 1 -88Q81 -111 89 -38Q64 -9 33 -31Q1 -12 -17 -39Q-22 -21 -45 -22L-54 -34Q-58 -8 -76 -9L-78 5Z',hair,0)
      path('M-77 -51Q-70 -88 -36 -82Q-54 -77 -58 -58Q-67 -59 -77 -51M-22 -83Q-15 -105 7 -98L-5 -91Z',light,0)
      line('M-65 -53Q-54 -64 -44 -63',5,light)
    } else if (bob) {
      path('M-85 3Q-100 -78 -12 -95C42 -102 93 -69 84 -1L70 5L58 -26L37 -22L28 -44L26 -23Q-9 -18 -33 -23L-37 -35L-41 -21L-62 -20L-71 5Z',hair,3.8)
      path('M-70 -50Q-42 -93 10 -82Q-15 -74 -31 -55L-33 -63Q-53 -59 -70 -50',light,0)
      line('M-66 -37L-48 -49',12,ink)
      line('M-66 -37L-48 -49',6,'#ffdf82')
    } else if (phones) {
      path('M-86 8Q-100 -12 -91 -45Q-110 -79 -75 -84Q-51 -121 -16 -98Q3 -126 34 -101Q68 -116 77 -80Q112 -74 87 -37Q80 -21 51 -14Q58 -21 55 -32Q28 -9 4 -22Q10 -26 11 -34Q-18 -16 -49 -34L-71 11Z',hair)
      path('M3 -71Q39 -104 67 -75Q50 -79 38 -70Q31 -78 3 -71M-57 -59Q-49 -85 -20 -80Q-43 -70 -57 -59',light,0)
    }
    g.restore()
    for (const s of [-1,1]) {
      const ex=x+s*(34-6*u*u), ey=12+y, w=1-.22*Math.max(0,s*u)
      g.save()
      g.translate(ex,ey)
      g.scale(w,1)
      const blush=phones?'#e99c79':specs?'#ea8863':'#ff9b80'
      oval(s*8,20,10.5,5,blush)
      if (!bob) line('M-9 -20Q0 -25 10 -21',3.6)
      if (blink>.78) {
        line(smile>1?'M-9 2Q0 -8 9 2':'M-9 1Q0 8 9 1',4.2)
      } else {
        const dx=glance*4, height=(specs?11:14)*(1-blink)
        oval(dx,0,6.8,height,ink)
        if (height>6) oval(dx-1.4,-height*.5,2,2.5,ivory)
        if (bun||bob) line(`M${dx-6} ${-height+3}q6 -5 13 0`,2.8)
      }
      if (specs) oval(0,0,23,23,'#fffce61a',4)
      g.restore()
    }
    if (specs) {
      const gap=34-6*u*u
      const left=23*(1-.22*Math.max(0,-u)), right=23*(1-.22*Math.max(0,u))
      line(`M${x-gap+left} ${y+9}Q${x} ${y+3} ${x+gap-right} ${y+9}`,3.6)
      line(`M${x-gap-left} ${y+8}L${-78+9*u} 7M${x+gap+right} ${y+8}L${78+9*u} 7`,3.5)
    }
    g.save()
    g.translate(x*.95,44+y)
    if (talk>.15) {
      g.scale(1,talk)
      path('M-12 -2Q0 1 12 -2Q10 15 0 15Q-10 15 -12 -2Z','#7a3444',3.5)
      path('M-7 10Q-2 5 7 9Q2 16 -7 10Z','#ff9679',0)
    } else {
      line(`M-10 0Q0 ${10*smile} 10 -1`,3.6)
    }
    g.restore()
    if (phones) {
      const side=u<0?1:-1
      g.save()
      g.scale(-side,1)
      line('M-86 10C-87 -53 -80 -104 0 -104Q49 -105 76 -71',18)
      line('M-86 10C-87 -53 -80 -104 0 -104Q49 -105 76 -71',10,'#66dfcd')
      oval(-80,17,30,41,'#29707b',4)
      oval(-86,16,26,34,'#70dfc5',3.6)
      line('M-94 17l7 8 12 -17',5,'#244354')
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
      outline:'M-77 -7Q-59 -6 -47 -24Q-34 -45 5 -39Q21 -38 22 -27Q21 -21 11 -22Q-16 -26 -16 -5Q-16 14 -1 17Q14 17 13 26Q10 37 -15 32L-45 26L-72 26Z',
      fingers:'M-42 -20Q-32 -34 -16 -34M-37 -10Q-31 -23 -21 -24'
    },
    mouse: {
      wrist:[-75,-3],
      outline:'M-90 -20Q-67 -17 -56 -27Q-31 -46 -4 -28L11 -12Q14 -3 5 0L-3 0Q-7 8 -20 4Q-42 21 -80 14Z',
      fingers:'M5 0Q-4 -12 -17 -15M-3 0Q-17 -12 -27 -8M-20 4Q-33 -3 -39 0'
    }
  }

  // 어깨, 팔꿈치와 손목을 지나는 곡선을 따라 소매의 안팎과 접히는 주름을 한꺼번에 그린다.
  function sleeve(g, colors, shoulder, elbow, wrist) {
    const {coat,fold}=colors, {line,path,oval}=pens(g)
    const [sx,sy]=shoulder, [ex,ey]=elbow, [wx,wy]=wrist
    const b=Math.atan2(wy-ey,wx-ex)
    const mid=[(sx+ex)/2,(sy+ey)/2]
    const fore=[ex*.64+wx*.36,ey*.64+wy*.36]
    const d=`M${sx} ${sy}L${mid}Q${ex} ${ey} ${fore}L${wx} ${wy}`
    g.save()
    g.lineCap='butt'
    for (const [r,c] of [[30.5,ink],[26.5,coat]]) {
      oval(sx,sy,r,r,c)
      line(d,2*r,c)
    }
    g.restore()
    g.save()
    g.translate(ex,ey)
    g.rotate(b)
    const length=Math.hypot(wy-ey,wx-ex)
    if (length>53) {
      path(`M20 16Q${length/2} 23 ${length-16} 14L${length-16} 26Q23 26 20 20Z`,fold,0)
      line('M2 -17Q12 -21 21 -20',3,fold)
    }
    g.translate(length,0)
    path('M-17 -28Q-6 -30 6 -24L6 23Q-3 29 -17 28Z',ivory,3.5)
    line('M-10 -17V14',2.5,coat)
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
      for (const v of [52,80,108]) if (v+neck<-10) oval(9-lean*(v-18)/(-neck-18),v,4,4,ivory,2.5)
    } else if (id==='sora') {
      path('M-33 3Q0 24 31 3L39 14Q1 49 -39 15Z',ivory,3.6)
      line('M-25 15Q0 32 25 15',3,coat)
    } else {
      path('M-54 15Q-77 -12 -23 -12Q-17 9 4 14Q19 4 21 -10Q48 -14 53 10L16 30L2 22Q-23 39 -54 15Z',fold,4)
      line('M-8 27L-4 68M15 30L18 61',4,ivory)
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
    line(shape.fingers,3)
    g.restore()
    sleeve(g,colors,[lean-52,shoulder+8],elbow,wrist)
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
