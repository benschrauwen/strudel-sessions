synth('arcoil', { amp: .35, freq: 98, cut: 900, bend: 1, accent: .72, sweep: 1, twin: 0, dur: .1, pan: 0, send: .09 }, p => {
  // The accent and the fall of the filter are independent on each step.
  const a = p.accent
  const d = p.dur
  const pitch = env([p.bend,1],[d*.63],-2.7)
  const f = p.freq*.987*pitch
  const vco = saw(f)*.91 + varSaw(f,.12,.064)*.47
  const slope = env([-.11,.243,.14,-.12,-.27],[.006,d*.24,d*.38,d*.41],[1,.2,0,-.8])
  const cutoff = min(9700,p.cut*(1 + p.sweep*slope))
  const rq = .202 - a * .088
  const front = rlpf(vco + noise()*.092,cutoff,rq)
  const ring = bp(front,cutoff,.28)
  const core = sat(front*.52 + ring*(1 + a*.59))
  // A second, lower band keeps the body of the saw under the whistle.
  const body = rlpf(vco, min(p.cut*.52+315,945),.42)
  const form = bp(vco + front*.35 + .12*noise(),min(13100,cutoff*2.31),.176)
  const second = sat(form*10.48)*p.twin
  const low = hp(sat(body * 1.84),426)
  const edge = hp(sat((vco + .49*noise())*.9 + core*2.7),1850)
  const dirt = hp(sat(core*2.1 + low*.54 + vco*.48),210)
  const drive = min(1,p.cut*.00094)
  const rasp = hp(sat((vco + low*.83) * 2.15 + core*1.94),1080)
  // The clipped saw below the filter stays on G even on the octave slides.
  const raspNote = saw(96.8) + varSaw(193.6,.18,.07)*.42
  const crunch = sat(raspNote*3.1 + .83*vco + noise()*.35)
  const throat = bp(crunch,868,1.2) + bp(crunch,1450,.74)*.51
  const grit = hp(sat(2.06*throat + raspNote*.7 + crunch*.5),469)
  const tone = dirt*.54 + low*.21 + second*1.16 + edge*.89*drive + hp(dirt,2980)*.47 + rasp*.33 + rasp*.45
  const gate = env([0,.98,1,.84,0],[.0014,.014,d*.605,d*.169],[-2,1,-1,-1.3])
  const base = env([0,.88,.72,0],[.002,d*.73,d*.27],[-2,-1,-1],true)
  const opened = lp(tone,min(13800,1680 + p.cut*p.cut*.0062))
  const raspLevel = .59 - .17*drive
  const backing = lp(grit*base,min(7700,p.cut*4.5))*raspLevel
  const x = pan((opened*gate + backing)*p.amp*(.91+.07*a),p.pan)
  out(12,x)
  out(14,x*p.send)
})

synth('arroll', { amp: .44, freq: 49, cut: 670, dur: .1, bite: .6, send: .07, thin: 0 }, p => {
  // A low thump with a separate, very short pitched attack.
  const d = p.dur
  const f = p.freq * env([1.98,1.88,1.32,1.61,1.43],[d*.24,d*.34,d*.285,d*.18],-.67)
  const wave = sin(f,-1.02) + sin(f*2,.24)*.21
  const sub = sat(wave*1.67 + sin(f*3)*.14)
  const vco = saw(p.freq*1.978)+saw(f*2.88)*.54
  const rasp = rlpf(vco, p.cut*env([.88,1,.43,.27],[.004,.016,.067],-2),.53)
  const thunk = sat(rasp*1.37 + sin(f*3.23)*.46 + noise()*.17)
  const tip = env([0,1,.39,.066,0],[.001,.011,.027,.039],[-2,0,-1,-1.3])
  const low = (sub*(1-p.thin) + hp(sub,86)*p.thin)*p.amp
  const smoothed = lp(low,310)
  const shape = env([0,.41,1,.76,.01,0],[.005,d*.14,d*.31,d*.45,.006],[0,-1,0,1,0],true)
  const pick = hp(lp(thunk,2650),217)*p.bite*p.amp
  const knock = bp(vco,263,.8)*shape*p.amp*.85
  const crunch = sat(vco*.97 + rasp*1.67 + wave*.64 + noise()*.17)
  const grain = hp(lp(crunch,3130),303)
  const dark = (grain + bp(grain,838,.82)*.73) * shape*p.amp*p.bite
  const room = [delay(dark,.009), delay(dark,.017)]
  const hollow = bp(vco,375,.74)*p.amp*shape
  const spread = (delay(hollow,.008) - delay(hollow,.0118))*.78
  const tail = lp(room,2560)*.75 + [spread,-spread]
  const x = smoothed*shape + pick*(tip + shape*.106) + knock + dark*.695
  out(10,pan(x) + tail)
  out(14,pan(hp(x,222)*p.send))
})

synth('arreply', { amp: .27, freq: 98, cut: 780, dur: .122, send: .13, pan: 0 }, p => {
  // Fixed pitch, two independent moving peaks. No oscillator glide.
  const f = p.freq*.988
  const d = p.dur
  const fg = env([1.06,1,.86,.625,.615],[d*.08,d*.23,d*.31,d*.38],0)
  const tg = env([1940,1880,1750,1440,1260],[d*.21,d*.25,d*.32,d*.22],0)
  const vco = saw(f) + varSaw(f,.19,.037)*.17
  const reed = sat(vco*1.8 + noise()*.095)
  const chest = bp(reed,p.cut*fg,.39)
  const mouth = bp(reed,tg,.34)
  const edge = hp(vco + noise()*.65,1840)*env([1,.5,.13],[.016,.093],-2)
  const vowel = sat(chest*4.64 + mouth*6.8 + edge*.8)
  const e = env([0,.97,1,.76,0],[.002,d*.16,d*.55,d*.265],[-1,-1,.3,-1],true)
  const x = hp(lp(vowel + hp(vowel,1890)*.39,6130),235)*e*p.amp
  out(12,pan(x,p.pan))
  out(14,pan(x*p.send,p.pan))
})

synth('arclank', { amp: .23, freq: 392, cut: 7780, send: .18, pan: 0 }, p => {
  // A near-square 390 Hz pulse. Bring out the odd harmonics.
  const f = p.freq * .9954
  const pulse = saw(f) - saw(f*2)*.5
  const square = sat(sin(f)*15.9)
  const top = hp(square,1600)
  const hot = sat(top*1.67 + pulse*.22)
  const body = square*.54 + hot*.67 + hp(hot,2300)*.41
  const shape = env([0,1,.91,.92,0],[.001,.009,.088,.011],[-1,-1,0,-2],true)
  const x = lp(body+noise()*env([.37,0],[.024],-1),p.cut)*p.amp*shape
  const width = (delay(x,.0041)-delay(x,.0083))*.22
  out(12,pan(x,p.pan) + [width,-width])
  out(14,pan(x)*p.send)
})

synth('archug', { freq: 49, amp: .18, cut: 536, send: .21 }, p => {
  const hz = p.freq*.99
  const wind = noise()
  const teeth = saw(hz) + saw(hz*2.012)*.51 + wind*.18
  const fc = p.cut * env([.67,1.09,.93],[.023,.074],-1)
  const grunt = hp(rlpf(teeth,fc,.164),228)
  const attack = env([0,1,.86,0],[.006,.061,.051],[-2,0,-1.12],true)
  const x = (sat(grunt*2.5) + bp(wind,2440,.74)*.4)*attack*p.amp
  const spread = delay(x,.011) - delay(x,.018)
  out(12,pan(x) + [spread,-spread]*.31)
  out(14,pan(x)*p.send)
})

synth('arinhale', { amp: .4, freq: 196, dur: .414, send: .22 }, p => {
  // Reverse choir. G, D and the upper G rise about a semitone into the downbeat.
  const [drift,layers] = voices()
  const t = p.dur
  const bloom = env([0,.42,1],[t*.62,t*.38],[.27,1])
  const cut = env([0,.61,1,.65,0],[t*.42,t*.34,t*.211,t*.029],[.8,.46,-.2,-2],true)
  const f = p.freq * env([.978,.993,1.005,1.05],[t*.44,t*.22,t*.34],[-1,0,.25])
  const w = (.022 - bloom*.013)*drift
  const section = f * (1 + sin([5.9,4.7],[.4,1.1])*.006)
  const root = saw(section*[1-w*.8,1+w*1.1])
  const fifth = saw(section*[1.5+w*1.18,1.5-w*1.37])
  const octave = saw(section*[2-w*1.62,2+w*1.87])
  const group = saw(f)*.62 + saw(f*1.5)*.54 + (root + fifth*.92 + octave*.76)*layers
  const breath = [noise(),noise()]
  const throat = group - delay(group,.00041)*.53 + breath*(1.12-.49*bloom)
  const mouth = .77 + .25*bloom
  const chest = bp(group,363,.48)*(1.13-.78*bloom)
  const vowel = bp(throat,mouth*[748,787],.176) + bp(throat,mouth*[1098,1141],.12)*.56
  const ring = bp(throat,2220,.26)*.53 + bp(throat,3040,.24)*.39
  const air = (bp(breath,4410,.59) + hp(breath,7400)*.42) * bloom*.43
  const vowels = sin(f*4)*.36 + sin(f*3)*.33
  const body = vowels*bloom + (sin(f*2) + sin(f*1.5)*.86)*(.3-bloom*.19)
  const choir = sat((chest+vowel+ring)*1.24) + air*.55 + body*1.09 + ring*.66 + vowel*.27
  const wide = [delay(choir[1],.012),delay(choir[0],.022)]
  const x = (choir + wide*.22) * cut * p.amp
  out(12,x)
  out(14,x*p.send)
})

synth('aracid', { amp: .28, freq: 98, cut: 900, bend: 1, accent: .7, pan: 0, send: .1, dur: .1 }, p => {
  // A sliding oscillator, a short envelope and a hard-driven resonant filter.
  const glide = env([p.bend, 1], [p.dur * .57], -2.35)
  const hz = p.freq * .986 * glide
  const source = saw(hz) + varSaw(hz, .42, .08) * .29 + noise() * .046
  const a = p.accent
  const wah = env([.74, 1.165, 1.02, .81, .73], [p.dur * .044, p.dur * .29, p.dur * .48, p.dur * .25], [-3,-1,-1,0])
  const fc = min(9990, 66 + p.cut * (.69 + a * .42) * wah)
  const rq = .2 - a * .104
  const pole = rlpf(source, fc, rq)
  const edge = bp(pole, fc * 1.04, .35)
  const diode = sat((pole * .72 + edge * 1.43) * (1.22 + a * 1.75))
  const crunch = sat(hp(diode, 186) * 1.43 + source * 1.29 + pole * .47)
  // Cross-modulate the driven harmonics, then let the top open with the filter.
  const fuzz = sat((diode + source * .4) * (3 + pole * 1.8))
  const grit = crunch * .91 + hp(crunch,2180)*.44 + hp(fuzz,1480)*.46
  const shade = min(13600,410 + p.cut * p.cut * .00166 + p.cut*.69)
  const res = lp(lp(grit, shade * 1.08), shade)
  const shape = env([0,1,.92,.75,0], [.0015,p.dur * .42,p.dur * .36,p.dur * .18], [-1,0,-1,-2], true)
  const air = hp(fuzz,3080) * min(1,p.cut*.00042) * .63
  const bark = bp(sat(pole*.82+source*.66),905,1.3)
  const snap = hp(fuzz,3150) * env([1,.3,0],[.018,.056],-2)
  const edgeMix = min(1,p.cut*.00071)
  const x = (hp(res,105) + air*1.14 + bark*.64 + snap*edgeMix*.92)
    * shape * p.amp * (.62 + a*.46)
  out(12, pan(x, p.pan))
  out(14, pan(x * p.send, p.pan * -.75))
})

synth('arkick', { amp: .8, freq: 49, bite: 1, key: 1, thin: 0 }, p => {
  // Shape the pitch independently of the amplitude. Thin takes out the sub.
  const pitch = env([330,201,158,129,107,94,77,65,58,51,46,43,38],
    [.006,.009,.010,.010,.020,.020,.020,.010,.030,.045,.065,.09], -0.22)
  const body = sin(pitch * (p.freq / 49), .25)
  const weight = env([0,.81,.74,.76,1,.89,.34,0],[.0008,.026,.057,.063,.06,.052,.085],[0,-3,1,-1,-1,-.8,-3],true)
  const knock = body * weight
  const attack = env([1,.38,0], [.0042,.016], -2)
  const snap = hp(noise(),2550) * attack * .48 + hp(knock,304) * .53
  const rich = sat(knock * 2.21 + snap * p.bite)
  // A short, mid-forward rumble in parallel with the saturated drum.
  const rasp = sat(hp(rich, 460)*6 + bp(noise(),2540,1.1) * .74)
  const crack = hp(rasp,880)*env([0,1,.57,0],[.001,.039,.079],[-2,-1,-3])
  const x = lp(.68 * rich + .3 * knock + (snap * .51 + crack * 1.05)*p.bite, 9900)
  // Low bite settings trade the noisy snap for a chestier knock.
  const dark = max(0,1 - p.bite/.94)
  const fall = env([1,.76,0],[.043,.089],[-1,-1.7])
  const wood = (bp(sat(body*5.1 + noise()*.37),823,.56) + bp(noise(),1840,.69)*.34)*fall
  const short = env([0,.01,1,.97,0],[.073,.025,.085,.064],[0,0,0,-1])
  const thwack = x+dark*(wood*1.58 - hp(x,2540)*.86 - x*short*.31)
  const filter = hp(hp(thwack,124),122)
  out(18,pan((thwack * (1 - p.thin) + filter * p.thin) * p.amp))
  out(16,env([0,1,.93,.42,0],[.001,.032,.069,.104],[0,0,-.8,-2]) * p.key)
})

synth('arbase', { amp: .44, freq: 49, cut: 670, dur: .1, bite: .6, send: .07, thin: 0 }, p => {
  // The drop starts with the opening bass sound. Edit this copy independently.
  const d = p.dur
  const f = p.freq * env([1.98,1.88,1.32,1.61,1.43],[d*.24,d*.34,d*.285,d*.18],-.67)
  const wave = sin(f,-1.02) + sin(f*2,.24)*.21
  const sub = sat(wave*1.67 + sin(f*3)*.14)
  const vco = saw(p.freq*1.978)+saw(f*2.88)*.54
  const rasp = rlpf(vco, p.cut*env([.88,1,.43,.27],[.004,.016,.067],-2),.53)
  const thunk = sat(rasp*1.37 + sin(f*3.23)*.46 + noise()*.17)
  const tip = env([0,1,.39,.066,0],[.001,.011,.027,.039],[-2,0,-1,-1.3])
  const low = (sub*(1-p.thin) + hp(sub,86)*p.thin)*p.amp
  const smoothed = lp(low,310)
  const shape = env([0,.41,1,.76,.01,0],[.005,d*.14,d*.31,d*.45,.006],[0,-1,0,1,0],true)
  const pick = hp(lp(thunk,2650),217)*p.bite*p.amp
  const knock = bp(vco,263,.8)*shape*p.amp*.85
  const crunch = sat(vco*.97 + rasp*1.67 + wave*.64 + noise()*.17)
  const grain = hp(lp(crunch,3130),303)
  const dark = (grain + bp(grain,838,.82)*.73) * shape*p.amp*p.bite
  const room = [delay(dark,.009), delay(dark,.017)]
  const hollow = bp(vco,375,.74)*p.amp*shape
  const spread = (delay(hollow,.008) - delay(hollow,.0118))*.78
  const tail = lp(room,2560)*.75 + [spread,-spread]
  const x = smoothed*shape + pick*(tip + shape*.106) + knock + dark*.695
  out(10,pan(x) + tail)
  out(14,pan(hp(x,222)*p.send))
})

synth('arbite', { amp: .3, freq: 98, cut: 1100, pan: 0, send: .21, dur: .1 }, p => {
  // The answering chirp has a faster filter sweep and a little octave fuzz.
  const f = p.freq * env([1.13, .986], [.045], -3)
  const fc = p.cut * env([.56,1.21,.92,.48],[.004,.022,p.dur],[-1,-1,-2])
  const s = saw(f) + varSaw(f * 2.002, .32, .13) * .5
  const g = rlpf(s, fc, .121)
  const hot = sat((bp(g,fc,.44) + g * .31 + hp(s,320)*.28) * 3.8)
  const e = env([0,1,.75,0],[.0018,p.dur*.54,p.dur*.58],[-2,0,-3],true)
  const v = pan(hp(hot,253) * e * p.amp,p.pan)
  out(12,v)
  out(14,v*p.send)
})

synth('arhat', { stick: 0, amp: .24, cut: 7040, dec: .12, pan: 0, send: .05 }, p => {
  const crisp = noise() + (varSaw(3651,.21,.03) + varSaw(4753,.31,.05)) * .19
  const foil = lp(hp(crisp, p.cut*.77),12750) + bp(crisp, 6610,.42) * 1.18
  const e = env([0,1,.75,0],[.0006,.013,p.dec],[-1,-2,-2.46],true)
  const stick = (sin(1440) + sin(3720)*.82 + sin(5503)*.51)*env([1,0],[.017],-2)
  const ring = bp(crisp, 5480,.19) + bp(crisp,7030,.124)
  const metal = (stick*1.21 + ring*.94 - foil*.21)*p.stick
  const hat = pan((foil+metal) * e * p.amp,p.pan)
  out(8,hat)
  out(14,hat*p.send)
})

synth('arsnap', { amp: .23, freq: 195, pan: 0, send: .23, cut: 7200 }, p => {
  const fizz = hp(lp(noise(), p.cut),1450)
  const e = env([0,1,.49,1,.36,.91,0],[.002,.007,.002,.006,.003,.144],[-1,0,-2,0,-1,-4],true)
  const tuned = sin(p.freq*env([1.87,1,.92],[.012,.07],-2))*env([1,0],[.11],-3)
  const strike = pan((fizz * e * 1.13 + tuned*.56) * p.amp,p.pan)
  out(8,strike)
  out(14,strike*p.send)
})

synth('arvoice', { amp: .33, buf: 40, speed: 1, offset: 0, dur: 1.55, send: .5, pan: 0 }, p => {
  // Three spoken clips. The source is mono. The early reflections are stereo.
  const dry = sample(p.buf,p.speed,p.offset)
  const talk = hp(dry,156) + bp(dry,2450,.85)*.35
  const airy = hp(talk,3400)*.26
  const shape = env([0,1,1,0],[.006,max(.015,p.dur-.065),.059],0,true)
  const v = sat(talk * 1.31 + airy) * shape * p.amp
  const wide = [delay(v,.021),delay(v,.032)]
  out(12,pan(v,p.pan) + wide*.089)
  out(14,(pan(v) + wide*.39) * p.send)
})

synth('archoir', { amp: .22, freq: 196, cut: 2200, dur: .16, atk: .012, rel: .1, pan: 0, send: .4 }, p => {
  // Shift the first two formants from an open vowel towards "oh".
  const [drift,layers] = voices()
  const step = env([.896,1.005,.972],[.037,.18],-2)
  const f = p.freq * step * (1 + sin(5.1) * .0027)
  const det = drift * .0153
  const raw = saw(f) + (saw(f*[1-det,1+det]) + varSaw(2*f*[1+det*.47,1-det*.58],.24,.09)*.56)*layers
  const form = env([.54,1,.68],[.026,p.dur+.01],[0,-1])
  const ch = raw + [noise(),noise()] * env([.68,.31,.34],[.031,.11],-2)
  const chest = bp(ch, 853*form,.23) + bp(ch,1125*form,.17)*1.12
  const throat = bp(ch,2590 * form,.16)*.77 + raw*.044
  const amp = env([0,1,.61,0],[p.atk,p.dur,p.rel],[-1,-1,-3],true)
  const hiss = hp(ch,3980)*env([0,1,.23,0],[.008,.023,.109],-1)
  const throatEdge = hp(sat((chest+throat)*3.1),1610)
  const grain = hiss*1.17 + throatEdge*1.21 + bp(hiss, 3800, .61)*2
  const v = (lp(sat((chest+throat)*1.53),p.cut) + lp(grain,min(15230,p.cut*2.7)))*amp*p.amp
  out(12,(v + [delay(v[1],.015),delay(v[0],.024)]*.46) * [1-p.pan,1+p.pan])
  out(14,v*p.send)
})

synth('arstack', { amp: .18, freq: 196, cut: 3300, atk: .024, dur: .17, rel: .155, send: .38, spread: 1, pan: 0 }, p => {
  // The brass widens on each side of a fixed middle voice.
  const [drift,layers] = voices()
  const w = p.spread * drift
  const f = p.freq * env([.977,1,1.003],[p.atk+.006,.19],-3)
  const a = saw(f*[1.001-w*.012,1+w*.013])
  const b = varSaw(f*[1+w*.006,1-w*.008],.51,.045)
  const c = saw(f*[2-w*.034,2+w*.031])
  const choir = saw(f)*.77 + (a*.81+b+c*.61)*layers
  const bright = env([.37,1,.52,.33],[p.atk,p.dur,p.rel],[-1,-2,0])
  const brass = rlpf(choir, 210+p.cut*bright, .53)
  const amp = env([0,1,.65,0],[p.atk,p.dur,p.rel],[-2,-1,-2.65],true)
  const pick = hp(choir,1880) + [noise(),noise()] * .24
  const bow = lp(pick,min(p.cut*2.1,14000))*env([1,.66,0],[.042,.157],-2)
  const x = (sat(brass*1.16) + bow*1.58)*p.amp*amp
  out(12,x*[1-p.pan,1+p.pan])
  out(14,x*p.send)
})

synth('arveil', { amp: .105, freq: 392, cut: 1600, atk: 1.1, dur: 3, rel: .72, send: .45, pan: 0 }, p => {
  const [drift,layers] = voices()
  const d = drift*.007
  const f = p.freq*(1 + lfo(.41)*.003)
  const air = saw(f*[1-d,1+d]) + saw(f*[2+3*d,2-3*d])*.54 + [noise(),noise()]*.33
  const texture = sin(f)*.34 + air*layers*.74
  const shape = env([0,1,.84,0],[p.atk,p.dur,p.rel],[0,0,-2],true)
  const v = lp(texture, p.cut*(.81+lfo(.25)*.21))*p.amp*shape
  out(12,(v + [delay(v[1],.015),delay(v[0],.024)]*.46) * [1-p.pan,1+p.pan])
  out(14,v*p.send)
})

synth('arhold', { amp: .28, freq: 49, cut: 277, dur: 3, atk: .1, rel: .3 }, p => {
  const f = p.freq * .994
  const sub = sin(f) + sin(f*2.002) * .37
  const organ = lp(saw(f*.999)+saw(f*2.009)*.49,p.cut)
  const e = env([0,1,.81,0],[p.atk,p.dur,p.rel],[-1,0,-2],true)
  out(10,pan(sat(sub+organ*.52)*e*p.amp))
})

synth('arsky', { reverse: 0, amp: .12, cut: 5200, atk: 1, dur: .24, rel: .35, send: .33 }, p => {
  const e = env([0,1,.88,0],[p.atk,p.dur,p.rel],[1.3,0,-3],true)
  const air = [noise(),noise()]
  const f = 810 + p.cut * e
  const wash = bp(air,f,.46) + hp(air,7550)*.45
  const mist = bp(air,1660,.75)*e*1.68
  const v = (wash*(1-p.reverse) + mist*p.reverse)*p.amp*e
  out(12,v)
  out(14,v*p.send)
})

synth('arrise', { amp: .18, freq: 49, cut: 1610, dur: 8, send: .2 }, p => {
  const climb = env([1,1.206,1.474,1.79,2],[.27*p.dur,.29*p.dur,.28*p.dur,.16*p.dur],.57)
  const f = p.freq*climb
  const e = env([0,1,.88,0],[p.dur*.32,p.dur*.57,p.dur*.11],[0,0,-1],true)
  const v = (saw(f*[.994,1.005])*.38 + saw(f*2.004)*.83 + saw(f*3)*.51) * e
  const x = lp(v, p.cut*climb*.49) * p.amp
  out(12,x)
  out(14,x*p.send)
})

synth('arimpact', { amp: .23, freq: 49, send: .49 }, p => {
  const spray = [noise(),noise()]
  const boom = sin(p.freq*env([2.8,1,.61],[.072,.62],-4)) * env([1,0],[.91],-3)
  const wash = hp(spray,4010)*env([0,1,.51,0],[.002,.067,1.63],[-2,-1,-4],true)
  const x = (wash+boom*.64)*p.amp
  out(12,x)
  out(14,x*p.send)
})

synth('ar_mix', { kick: 1, bass: 1, duck: .84, space: 1, glue: .73, level: .96, beat: .414, drift: 1, layers: 1 }, p => {
  // The mixer runs after the note group. voices() reads these two control buses.
  replaceKR(28, [smoother(p.drift), smoother(p.layers)])
  const drums = input(8)
  const bass = input(10) * smoother(p.bass)
  const melody = input(12)
  const send = hp(input(14), 280)
  const key = input(16, 1)
  const drum = input(18) * smoother(p.kick)
  const pump = key * smoother(p.duck)

  // Widen the melody above 284 Hz. Keep the low end in the center.
  const dry = hp(melody, 284)
  const double = (delay(dry[1], .0084) - delay(dry[0], .0145)) * .41
  const direct = melody + [double, -double]

  // Crossed dotted eighth and quarter echoes feed a shared room.
  let echo = comb([send[1], send[0]], .9, [p.beat * .75, p.beat], 2.07)
  echo = lp(hp(echo, 410), 4900)
  const verb = reverb([delay(send[0], .026), delay(send[1], .036)] + echo * .47, 1, .894, .48)
  const wet = (hp(verb, 231) * 1.58 + echo * .56) * smoother(p.space)

  // The kick compresses the musical layers, leaving the drum transients clear.
  let bed = (direct + wet) * (1 - pump * .78) + bass * (1 - pump * .36)
  bed = bed + hp(bed, 2380) * .1

  // Link both channels to the louder peak before saturation and limiting.
  const air = hp(drums + drum + bass,1270)
  const width = (delay(air[0],.011) - delay(air[1],.016)) * .55
  const sum = bed + drums + drum + [width,-width]
  // Tilt the hard groove toward the upper harmonics. The kick control
  // envelope decays between beats. Three delays carry the boost to the hats.
  const hot = min(1, key*2 + delay(key,.103) + delay(key,.205) + delay(key,.309))
  const presence = hp(sum,455)*.54 + bp(sum,3670,1.47)*.36 + bp(sum,493,1.2)*.31
  const mix = leakDC(sum + presence * (.26+.74*hot), .9988)
  const glue = smoother(p.glue)
  const detect = max(abs(mix[0]), abs(mix[1]))
  const linked = compander(mix, detect, .49, 1, 1 - .79 * glue, .006, .091)
  const color = sat(linked * (1.02 + .69 * glue))
  const master = limiter(color * smoother(p.level), .891, .003)
  // Leave headroom for true peaks and lossy encoding.
  out(0, master * .71)
})
