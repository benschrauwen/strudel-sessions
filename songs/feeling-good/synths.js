synth('fgvoice', { amp: .35, freq: 174.61, dur: .65, pan: 0, send: .28, bend: 0, vowel: 2, end: 1.65, air: 1, vibrato: 1 }, p => {
  // Start the glide at p.bend semitones above or below the sung pitch.
  const t = max(.055, p.dur)
  const glide = min(t * .41, .105)
  const glideHz = env([2 ** (p.bend / 12), 1.004, 1], [glide, .054], [-1.25, 0])
  const open = env([.939, 1.009, 1, 1, .95], [min(.06, t * .24), .055, max(0, t - .202), .117], [-1, 0, 0, 2])
  const vibrato = env([.0009, .0018, .0127, .0105], [.112, .29, .48], [0, 1, 0]) * p.vibrato
  const flutter = sin(5.21 + .27 * sin(.93), 2.2 + p.freq * .028)
  const pitch = p.freq * glideHz * open * (1 + vibrato * flutter + .0037 * sin(1.37) + .033 * lp(noise(), 61))
  const breath = p.air * env([.23, .63, .064, .052, .241, 0], [.014, min(.07, t * .31), .015, max(0, t - .136), .092], [0, -2, 0, 2, 0])
  const air = hp(noise(), 980)
  // A soft glottal pulse, the throat and the noisy rush of air.
  const cycle = sin(pitch, .35 * sin(1.9))
  const fold = max(0, cycle)
  const glottis = fold * fold * (.92 - .76 * sin(pitch, 1.571))
  const aspiration = .54 + sin(pitch, 1.7) * .36
  const glottal = env([.035, .42, .97, .87, .31], [min(.025, t * .16), min(.044, t * .24), t * .61, t * .39], [1, -.8, -.35, 1])
  const throat = sin(pitch * .498, 1.15) * (.04 + .073 * (1 - glottal))
  const edge = hp(saw(pitch), 600) * .34
  const raw = (glottis * .79 + edge + throat) * (1 + .36 * lp(noise(), 160)) * glottal
  const source = lp(hp(raw, 270) + breath * air * aspiration * 1.4, 5780)
  // Slide between oo, oh, ah, eh and ee. Fractional values blend adjacent vowels.
  const morph = env([0, .13, .82, 1], [t * .38, t * .4, t * .22], [0, 1, -2])
  const v = min(4, max(0, p.vowel + (p.end - p.vowel) * morph))
  const shape = (a, b, c, d, e) =>
    a + (b-a)*min(v,1) + (c-b)*min(1,max(0,v-1)) + (d-c)*min(1,max(0,v-2)) + (e-d)*max(0,v-3)
  const jaw = env([.71, 1.035, 1, .92], [min(.065,t*.32), .12, t*.7], [-.3, 0, 0])
  const one = max(p.freq * 1.06, shape(329,456,707,501,306) * jaw)
  const two = shape(747,846,1140,1780,2140) * (.91 + .09 * jaw)
  const three = shape(2260,2370,2470,2460,2860)
  const chest = sin(pitch, 1.04) * .41 + sin(pitch * 2, 1.31) * .09
  const tract = bp(source, one, .164) * 2.37 + bp(source, two, .082) * 4.12 + bp(source, three, .099) * 2.96
  const ring = hp(bp(source, 3260, .19) * 1.32 + bp(source, 4020, .215) * .65, 2170)
  // Let the breath cross the next onset. Vibrato blooms on longer notes.
  const attack = min(.034, t * .29)
  const amp = env([0, .32, 1, .93, .86, .62, 0],
    [.014, attack - .014, t*.23, t*.39, t*.38 - attack, min(.092, .029 + t*.21)],
    [-1, -1.2, 0, 0, 1.3, -2.25], true)
  const emphasis = min(1.105, max(.909, 1.18 - p.freq * .00073))
  const throatTone = sin(pitch, .22 + .29 * sin(pitch, 1.2)) * .287
  const voice = (.73 * chest + throatTone*.76) * glottal + tract * 1.34 + ring * .86
  const transient = hp(air, 3150) * env([0,.34,0], [.014, min(t * .41,.086)], [0,-1.8])
  const sibilance = p.air * transient * .59 + .047 * air * breath
  const x = sat((voice + sibilance) * 1.53 * emphasis) * .53
  const vocal = pan(leakDC(x, .998) * p.amp * amp * (1 + flutter * .054), p.pan)
  out(22, vocal)
  out(14, vocal * p.send)
})

synth('fgstrings', { amp: .097, freq: 311, dur: 3.81, atk: .38, rel: 1.15, width: 1, send: .53, cut: 2950 }, p => {
  // A pair of small string sections. The two bows drift separately in time.
  const a = min(p.dur * .57, p.atk * 1.65)
  const bloom = env([0,.83,1,.62,0],[a, (p.dur-a)*.53,(p.dur-a)*.47,p.rel],[.55,.18,-1,-3.3],true)
  const f = p.freq * (1 + sin(4.76 + sin(.21)*.34,p.freq*.173) * .0032)
  const spread = p.width * (.0061 + sin(.39,p.freq*.17)*.0019)
  const left = saw(f*(1-spread)) + .66*saw(f*(1+spread*1.52)) + .29*saw(f*2.013)
  const right = saw(f*(1+spread)) + .66*saw(f*(1-spread*1.6)) + .29*saw(f*1.987)
  const body = [left,right]*.58 + sin(f, .7)*.4
  const bow = bp(noise(),2600,.45)*.13 + bp(body,1110,.47)*.44
  const timbre = lp(hp(body+bow,203), p.cut*(.63 + bloom*.48))
  const x = timbre * p.amp * bloom * .343 * (1 + .142*sin(2.1,p.freq))
  out(20,x)
  out(30,x*p.send*1.12)
})

synth('fghorn', { amp:.2, freq:155.56, dur:.39, atk:.018, cut:2120, send:.5 }, p => {
  const t = max(.08,p.dur)
  const f = p.freq * env([.908,1.022,1,.972],[p.atk,.068,t],[1,-1,2])
  const shape = env([0,1,.84,.68,0],[p.atk,.064,t-.074,.221],[-.6,-2,0,-3.2],true)
  const center = saw(f) + .57*varSaw(f*1.002,.61,.18) + sin(f,.84)*.5
  const tube = [saw(f*.989),saw(f*1.009)] + [saw(f*2.014),saw(f*1.981)]*.6
  const horn = sat((center+.62*tube)*1.36)
  const bell = lp(horn, p.cut*(.21+shape*.94)) + bp(horn,1480,.56)*.47
  const x = bell*shape*p.amp*.66
  out(20,x)
  out(30,x*p.send*1.12)
})

synth('fgpulse', { amp:.296, freq:155.56, dur:.092, cut:3860, send:.141 }, p => {
  // Keep the central saw hard and short against the soft outer voices.
  const t=max(.026,p.dur)
  const f=p.freq*env([1.028,.998,1],[.012,.051],[-2,0])
  const aperture=env([.71,1,.42,.13],[.009,.38*t,.63*t],[1.3,-1,-1])
  const gate=env([0,1,.75,.24,0],[.005,t*.41,t*.59-.005,.048],[-1,-1.7,-.21,-1.64],true)
  const reed = saw(f)+.38*varSaw(2.006*f,.21,.23)+.32*sin(f,.29)
  const sides=[saw(f*.984)+saw(f*1.006),saw(f*1.016)+saw(f*.993)]
  const growl = sat((sides*.53+reed)*1.27)
  const buzz = rlpf(growl, min(14700,460+p.cut*aperture),.63)
  const rasp = bp(hp([noise(),noise()],710), 1600+4100*aperture, .86)
  const pluck = env([1,.42,0],[.008,.021],[-1,-1.7])
  const snap = hp(growl,2300)*.54 + rasp*(.31+.46*pluck) + sin(f*3.01)*pluck*.46
  const x = hp(buzz*.83 + bp(growl,1150,.56)*.51 + snap,141) * gate*p.amp*.6
  out(12,x)
  out(32,x*p.send)
})

synth('fgedge', { amp:.115, freq:155.56, dur:.074, width:1, cut:4270, pan:0, send:.17 }, p => {
  const t=max(.021,p.dur)
  const gate=env([0,.36,1,.6,0],[.003,t*.22,t*.78-.003,.043],[-.44,.38,-1.62,-2.3],true)
  const f=p.freq*2
  const w=p.width
  const pair=[saw(f*(1-.011*w))+saw(f*(1+.024*w)),saw(f*(1+.012*w))+saw(f*(1-.027*w))]
  const fizz=hp(pair+sin(f*2,.68*sin(f))*0.66 + [noise(),noise()]*.14,871)
  const edge=lp(fizz, min(13750,p.cut*1.58))
  const shimmer=hp([saw(1.957*f),saw(2.043*f)] + [noise(),noise()]*.3,1120)
  const x=(edge + shimmer*.49 + pan(hp(saw(f*.5),1420)*1.13,p.pan))*p.amp*gate*.86
  out(12,x)
  out(32,x*p.send)
})

synth('fgkick', { amp:.76, freq:43.65, bite:1 }, p => {
  // Most of the weight sits in the middle of the beat's first half.
  const pitch=env([289,169,100,72,54,46,43.65,41.5,36],[.004,.008,.013,.022,.031,.053,.064,.045],[-1,-1,-.4,-.8,-1.7,-1,0,0])
  const f=pitch*(p.freq/43.65)
  const y=sin(f,.41)
  const punch=env([0,.81,.94,1,.9,.42,0],[.0014,.020,.064,.061,.043,.066],[-2,-1,.16,0,.2,-1.64],true)
  const h=env([1,.3,0],[.045,.106],-1)
  const body=sat((y+.14*sin(2*f,.28))* (1.43+h*.82))*.94
  const click=env([0,1,.27,0],[.00021,.002,.0063],[0,-1,-2])*
    (sin(env([2310,637,305],[.0018,.004],-2))*.74+hp(noise(),3750)*.62)*p.bite
  out(18,pan(p.amp*(punch*body*.538+click*.591)))
  out(16,env([1,1,.61,.12,0],[.092,.047,.061,.04],[0,.1,0,-.8]))
})

synth('fgsub', { amp:.34, freq:38.89, dur:.47 }, p => {
  // The pitch stays on E flat as the upper riff climbs out of it.
  const t=max(.12,p.dur)
  const f=p.freq*env([1.071,1,.993,1],[.043,.061,.071],-2)
  const roll=sin(3.94/t,1.73)
  const a=env([0,.39,1,.92,0],[.24*t,.21*t,.49*t,.06*t],[1,1,-1,-1],true)
  const sub=sin(f,-.17)*.91 + sin(f*2,.19)*1.11 + sin(f*3,1.94)*.31
  const hold=sat(sub*.95) * (.83+.17*roll)
  const grind=lp(hp(sat(saw(f*2)*2.1),126),730)*.5
  out(10,pan((hold+grind*(.72+.49*roll))*p.amp*a*.61))
})

synth('fgreese', { amp:.26, freq:77.78, dur:1.88, atk:.09, cut:612, send:.17 }, p => {
  const attack=min(.47*p.dur,p.atk)
  const a=env([0,1,.84,0],[attack,p.dur-attack,.22],[-1,-1,-3],true)
  const f=p.freq
  const air=[saw(f*1.013)+saw(f*2.018),saw(f*.983)+saw(f*1.977)]
  const tone=sin(f)+.34*sin(f*.5,.34)+.33*sin(f*2,1.95)
  const x=lp(pan(tone)+hp(air,115)*.41,p.cut)*p.amp*a*.36
  out(10,x)
  out(36,x*p.send)
})

synth('fgclap', { amp:.29, send:.22 }, p => {
  const tap=env([0,1,0,.93,0,.98,0,.82,0],[.00066,.007,.002,.009,.002,.01,.002,.182],-2.67,true)
  const texture=[noise(),noise()] + noise()*.75
  const clap=hp(lp(texture,11310),968)*.64 + bp(texture,1520,.55)*1.16
  const shell=sin(env([344,205,202],[.018,.046],-2))*.39
  const x=(clap+shell)*tap*p.amp
  out(8,x)
  out(34,x*p.send)
})

synth('fghat', { amp:.19, dur:.119, dec:.09 }, p => {
  const t=p.dec
  const a=env([0,1,.59,0],[.0005,.009,t],[-1,-1,-3.3],true)
  const metal=sin(7209,sin(4223)*2.16)+sin(10377,sin(9158))
  const hiss=hp([noise(),noise()] + .64*noise() + metal*.34,7336)
  out(8,hiss*a*p.amp)
})

synth('fgroll', { amp:.17, dur:.15, send:.12 }, p => {
  const t=min(.178,p.dur*1.17)
  const a=env([0,1,.51,0],[.0012,t*.33,t*.67],[-1,-2,-2.5],true)
  const crack=hp(noise(),1760) + bp(noise(),2290,.5)
  const shell=sin(env([418,210,182],[.017,t*.76],-2),.39)
  const x=(pan(shell*.88+crack)*.86 + [noise(),noise()]*.32)*a*p.amp*.86
  out(8,x)
  out(34,x*p.send)
})

synth('fghit', { amp:.39, freq:38.89, send:.42 }, p => {
  const f=env([125,67,p.freq,p.freq*.96],[.026,.082,1.66],[-2,-2,0])
  const l=env([0,1,.83,0],[.006,.178,1.916],[0,-.8,-2.05],true)
  const h=env([0,1,.42,0],[.005,.124,1.41],-2)
  const crash=lp([noise(),noise()]+noise()*.35,7850)
  const x=hp(crash,815)*h*p.amp*.36
  out(10,pan(sat(sin(f)*1.26+.26*saw(f*2))*p.amp*l*.615))
  out(26,x)
  out(34,x*p.send)
})

synth('fgrise', { amp:.2, dur:14.25, send:.22 }, p => {
  const t=p.dur
  const a=env([0,.23,.71,1,0],[t*.55,t*.35,t*.098,t*.002],[1,1,0,0],true)
  const h=env([370,1090,5240,9750],[t*.45,t*.37,t*.18],1.2)
  const fizz=bp([noise(),noise()],h,.82)
  const whistle=sin(h*.22,1.37*sin(h*.11))*.135
  const x=(fizz + hp(noise(),5450)*.34 + whistle)*a*p.amp*.78
  out(26,x)
  out(34,x*p.send)
})

synth('fgsigh', { amp:.12, dur:1.86, send:.35 }, p => {
  const t=p.dur
  const a=env([0,.12,1,0],[t*.28,t*.687,t*.033],[1,2,-1],true)
  const f=env([440,3450,872],[.86*t,.14*t],1.5)
  const breath=bp([noise(),noise()],f,.94) + .45*bp(noise(),f*1.22,.31)
  const x=(breath + sat([saw(315),saw(309)]*.17))*p.amp*a
  out(26,x)
  out(34,x*p.send)
})

synth('fgcut', { amp:1, dur:.78 }, p => {
  // Seal the delay and reverb returns for a breath before the downbeat.
  out(24,env([0,1,1,0],[.043,p.dur,.107],[-1,0,.42],true)*p.amp)
})

synth('ar_mix', { kick:1, bass:1, voice:1, lead:1, strings:1, duck:.88, space:1, level:.95, beat:.47619 }, p => {
  const lead=smoother(p.lead), voice=smoother(p.voice)
  const bass=smoother(p.bass), strings=smoother(p.strings)
  const gate=1 - input(24,1)
  const pump=input(16,1)*smoother(p.duck)
  const line=input(12)*lead
  const side=(delay(line[1],.0083)-delay(line[0],.0113))*.22
  const front=line+[side,-side]*1.51
  const room=hp(input(14)*voice+input(30)*strings+input(36)*bass,211)
  const plates=hp(input(32)*lead+input(34),371)
  const early=comb([room[1],room[0]],.9,[p.beat*.75,p.beat],2.08)
  const veil=reverb([delay(room[0],.037),delay(room[1],.051)] + lp(early,3750)*.33,1,.911,.46)
  const steel=reverb(plates,1,.69,.43)
  const fx=hp(veil,217)*1.41+lp(hp(early,324),3910)*.23+hp(steel,391)*1.31
  const mix=input(22)*voice + input(20)*strings + front*(1-pump*.914) + input(26)
  const bed=(mix+fx*smoother(p.space)*(1-pump*.66))*gate
  const sum=leakDC(input(18)*smoother(p.kick)+input(8)+input(10)*bass*(1-pump*.68)+bed,.9987)
  const detector=max(abs(sum[0]),abs(sum[1]))
  const glue=compander(sum,detector,.39,1,.37,.004,.094)
  out(0,limiter(sat(glue*1.82)*smoother(p.level),.871,.003))
})
