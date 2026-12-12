synth('arkick', { amp: .78, freq: 49, bite: 1, key: 1 }, p => {
  // Shape the pitch dive here. The drive backs off as the low tail settles.
  const pitch = env(
    [233, 191, 143, 104, 86, 69, 57, 51, 49, 49, 44, 41],
    [.005, .006, .011, .009, .012, .015, .018, .03, .043, .039, .037]
  )
  const body = sin(pitch * (p.freq / 49), .25)
  const curve = env(
    [0, .36, .67, .82, 1, .93, .72, .38, .15, .046, 0],
    [.003, .005, .018, .019, .077, .018, .021, .014, .017, .019], 0, true
  )
  const drive = env([1.14, .62, .44, .30], [.013, .028, .077], -1)
  const hard = sat((body + .038 * body * body) * drive) / sat(drive) * .96
  const chip = sin(env([2320, 1730, 355, 238], [.0018, .0022, .004]), .3)
  const hit = env([0, 1, .27, 0], [.00014, .0019, .0059], [-1, -1, -2])
  const wood = sin(env([895, 523, 295], [.0014, .0033], -1), .57)
  const tap = (chip * .75 + wood * .53 + .38 * hp(noise(), 3890)) * hit * p.bite
  const weight = sin(pitch * .492, .25) * env([0, .29, .26, 0], [.008, .014, .021], [0, 0, -1])
  out(18, pan((hard * curve + tap + weight) * p.amp))
  // Bus 16 drives the ducking envelope independently of kick volume.
  out(16, p.key * env([1, .98, .79, .18, 0], [.036, .047, .049, .036], [0, 0, .2, -1]))
})

synth('arbase', { amp: .36, freq: 49, dur: .15 }, p => {
  const f = p.freq
  const bend = env([1.24, 1.12, 1, 1], [.027, .039, .049], -1)
  const sub = sin(f * bend, -.20)
  // The second harmonic grows louder on higher bass notes.
  const second = .38 + min(max((f - 49) / 16, 0), 1) * .25
  const color = sin(f * bend * 2, .24) * second + sin(f * bend * 3, 1.04) * .12
  const tick = sin(env([155, 126, 112], [.013, .028], -1)) * env([0, 1, 0], [.002, .048], [0, -2.5])
  const amp = env(
    [0, .195, .95, 1, .88, .53, 0], [.022, .035, .02, .02, .02, p.dur - .117],
    [1.4, 0, 0, 0, 0, -.8], true
  )
  out(10, pan((sat((sub + color) * .85) * amp + .31 * tick) * p.amp))
})

synth('arhold', { amp: .19, freq: 39, dur: .36, rise: 0 }, p => {
  // Hold the sub through the second drop. Detune the higher voices separately.
  const t = p.dur
  const f = p.freq * env([1, 1, 1 + p.rise, 1 + p.rise], [.39 * t, .37 * t, .24 * t], [0, .3, 0])
  const a = env([0, .09, .89, 1, .99, 0], [.12 * t, .145 * t, .14 * t, .59 * t, .067 * t], [2, 0, 0, 0, -1.7], true)
  const fundamental = sin(f, -.52)
  const [drift, layers] = voices()
  const strength = .39 + .23 * max(min((p.freq - 39) / 8, 1), 0)
  const upper = strength * sin(f * 3.055, .79) + .077 * sin(f * 2, .66)
  out(10, pan((fundamental + upper) * a * p.amp))
  const s1 = saw(f * (1 - .013 * drift)) + saw(f * (1 + .007 * drift))
  const s2 = saw(f * (1 + .014 * drift)) + saw(f * (1 - .006 * drift))
  const grit = hp(lp(sat([s1, s2] * 2.1), 2010), f * 3.65)
  const ring = [sin(f * (4 - .024 * drift)), sin(f * (4 + .033 * drift))]
  out(10, (grit * .88 + ring * .21) * a * layers * p.amp)
})

synth('artom', { amp: .22, freq: 168 }, p => {
  // The last two pitches set the low thump.
  const f = env([p.freq * 1.65, p.freq, 119, 87], [.003, .035, .057], [-2, -1, -1])
  const v = env([0, 1, .67, 0], [.002, .027, .063], [0, 0, -2.5], true)
  out(10, pan(sat(sin(f, .15) * 1.48) * v * p.amp))
})

synth('arglass', { amp: .32, freq: 440, pan: 0, cut: 3400, send: .25, length: 1 }, p => {
  const t = p.length
  const f = p.freq * env([1.051, 1.002, 1], [.006, .032], -2)
  const a = env([0, 1, .74, .34, 0], [.0015, .032 * t, .05 * t, .075 * t], [0, -1, -.8, -2.1], true)
  // Shorten the first stage of hit for a softer glass edge.
  const hit = env([1, .21, 0], [.029, .11], -2)
  const main = sin(f, hit * (sin(f * 2.002, .39) * .53 + sin(f * 5.012) * .38))
  const core = main + .31 * sin(f * 2, .58) + .206 * sin(f * 3, .41) + .103 * sin(f * 4, .6)
  let edge = lp(saw(f * 1.003) * .31 + sin(6 * f) * .095, p.cut * (hit + .56))
  edge = edge + hit * (sin(f * 8.01, .7) + sin(f * 7.01, 1.3)) * .11
  const dry = lp(sat((core + edge) * 1.12), p.cut * (.56 + .9 * hit)) * a * p.amp
  let x = pan(dry, p.pan)
  const air = hp(dry, 1310)
  x = x + [delay(air, .0042), delay(air, .0101)] * .70
  out(12, x)
  out(14, x * p.send)
})

synth('arhat', { amp: .2, pan: 0, dec: .12, cut: 5100 }, p => {
  let x = hp(lp(noise(), 13000), p.cut) + .25 * bp(noise(), 8300, .21)
  x = x + bp(noise(), 3370, .54) * .59
  const a = env([0, 1, .52, 0], [.0022, .18 * p.dec, .82 * p.dec], [-1, -1.7, -2.5], true)
  const k = pan(x * a * p.amp, p.pan)
  out(8, k)
  // Opposite polarities spread the wash across the stereo field.
  const wash = bp(noise(), 6700, 1.18) * a * p.amp * .31
  out(8, [wash, -wash])
  out(14, k * .105)
})

synth('arsnap', { amp: .16, pan: 0, tail: 0 }, p => {
  const snap = hp(lp(noise(), 9600), 1100) + bp(noise(), 1710, .68) * 1.13
  // The first five intervals space out the three clap hits.
  const flam = env([0, 1, .1, .92, .1, .81, 0], [.001, .008, .001, .009, .001, .154], [0, -2, 0, -2, 0, -3.3], true)
  const skin = sin(env([338, 170, 145], [.012, .076], -2)) * env([1, 0], [.119], -4)
  const fizz = hp(lp(noise(), 10400), 3920)
  const tail = env([0, 1.31, .73, .96, 0], [.003, .028, .066, .032], [-.3, 0, 0, -1.1])
  const x = pan((snap * flam + .65 * skin + fizz * tail * p.tail * .53) * p.amp, p.pan)
  out(8, x)
  out(14, x * .34)
})

synth('arveil', { amp: .17, freq: 130, cut: 1300, pan: 0, atk: .09, dur: .42, rel: .5, send: .38, rise: 0 }, p => {
  const f = p.freq * env([1, 1 + p.rise], [p.dur], 1.6)
  const a = env([0, 1, .65, 0], [p.atk, p.dur, p.rel], [-.2, -1, -3], true)
  // The filter opens a little later than the volume envelope.
  const filt = env([.38, 1, .46], [p.atk * 1.8, p.dur + .07], [-.65, -1.61])
  const [drift, layers] = voices()
  const a1 = saw(f * (1 - .011 * drift)) + saw(f * (1 + .006 * drift)) + .51 * saw(f * (2 + .004 * drift))
  const a2 = saw(f * (1 + .012 * drift)) + saw(f * (1 - .005 * drift)) + .51 * saw(f * (2 - .006 * drift))
  const stereo = rlpf([a1, a2], p.cut * filt + 198, .68)
  const x = layers * stereo * .52 * a * p.amp + pan(sin(f) * .38 * a * p.amp, p.pan)
  out(12, x)
  out(14, x * p.send)
})

synth('arglow', { amp: .17, freq: 130, pan: 0, atk: .09, dur: .38, rel: .15, send: .12 }, p => {
  // Slightly sharp upper harmonics give the sustained notes a slow shimmer.
  const f = p.freq
  const a = env([0, 1, .84, 0], [p.atk, p.dur, p.rel], [0, -1, -2.8], true)
  const x = pan((sin(f) + .16 * sin(f * 2.004) + .105 * sin(f * 3.009)) * a * p.amp, p.pan)
  out(12, x)
  out(14, x * p.send)
})

synth('arsky', { amp: .1, cut: 5200, atk: .008, dur: .17, rel: .6, send: .41 }, p => {
  // Independent noise on each side. Move cut to shift the airy band.
  const a = env([0, 1, .51, 0], [p.atk, p.dur, p.rel], [2, -1, -2.4], true)
  const x = hp(bp([noise(), noise()], p.cut, 1.32), 1860) * a * p.amp
  out(12, x)
  out(14, x * p.send)
})

synth('ar_mix', { kick: 1, bass: 1, duck: .84, space: 1, glue: .73, level: .96, beat: .48, drift: 1, layers: 1 }, p => {
  // The mixer runs after the note group. voices() reads these two control buses.
  replaceKR(28, [smoother(p.drift), smoother(p.layers)])
  const drums = input(8)
  const bass = input(10) * smoother(p.bass)
  const melody = input(12)
  const send = hp(input(14), 280)
  const key = input(16, 1)
  const drum = input(18) * smoother(p.kick)
  const pump = key * smoother(p.duck)

  // Widen the melody above 565 Hz. Keep the low end in the center.
  const dry = hp(melody, 565)
  const double = (delay(dry[1], .0084) - delay(dry[0], .0145)) * .57
  const direct = melody + [double, -double]

  // Crossed dotted eighth and quarter echoes feed a shared room.
  let echo = comb([send[1], send[0]], .9, [p.beat * .75, p.beat], 2.74)
  echo = lp(hp(echo, 410), 4900)
  const verb = reverb([delay(send[0], .026), delay(send[1], .036)] + echo * .47, 1, .846, .51)
  const wet = (hp(verb, 265) * 1.57 + echo * .62) * smoother(p.space)

  // The first build sweeps the bass away and clears the reverb at the drop.
  const [curve, tail] = input(22)
  const high = a2k(curve) * 640 + 28
  let bed = (direct + wet * (1 - tail)) * (1 - pump) + bass * (1 - pump * .36)
  const filtered = hp(hp(bed, high), high)
  const fade = min(curve * 16, 1)
  bed = bed * (1 - fade) + filtered * fade
  bed = bed + hp(bed, 2380) * .1

  // Link both channels to the louder peak before saturation and limiting.
  const mix = leakDC(bed + drums + drum, .9988)
  const glue = smoother(p.glue)
  const detect = max(abs(mix[0]), abs(mix[1]))
  const linked = compander(mix, detect, .49, 1, 1 - .79 * glue, .006, .091)
  const color = sat(linked * (1.10 + .858 * glue))
  const master = limiter(color * smoother(p.level), .891, .003)
  out(0, master)
})

synth('arjet', { amp: .16, freq: 98 }, p => {
  // Bend moves a band of noise and octave saws over the brass.
  const f = p.freq * env([.996, 1.024, .995], [.14, .91], -1)
  const bend = env([965, 3110, 2110, 770], [.149, .38, .72], [-1, -1, -1])
  const a = env([0, 1, .82, .39, 0], [.052, .196, .53, .77], [0, 0, -1, -3], true)
  const texture = [saw(1.992 * f) + saw(f * 4.034), saw(2.013 * f) + saw(3.961 * f)]
  const tone = hp(texture, 618) + [noise(), noise()] * .42
  const x = bp(sat(tone * 2), bend, 1.01) * p.amp * a
  out(12, x)
  out(14, x * .68)
})

synth('arstack', {
  amp: .21, freq: 392, cut: 5700, pan: 0, atk: .007, dur: .10, rel: .16,
  send: .27, spread: 1, rise: 0, shine: 0, phase: 0
}, p => {
  const [drift, layers] = voices()
  const a = env([0, 1, .69, 0], [p.atk, p.dur, p.rel], [-.9, -1, -3.3], true)
  const base = p.freq * env([1, 1 + p.rise], [p.atk + p.dur], 1.7)
  const motion = p.spread * drift
  let bank = pan(saw(base) + .29 * sin(base), p.pan)

  // Six moving saws around the central tone. Each row sets tuning, pan and starting phase.
  const offsets = [
    [-.021, -.84, .13], [.017, .87, .49],
    [-.009,  .61, .79], [.006, -.64, .25],
    [-.003, -.30, .51], [.003, .35, .68]
  ]
  for (let j = 0; j < offsets.length; j++) {
    const [offset, pos, phase] = offsets[j]
    const start = (phase + p.phase * (j + 1)) % 1
    const wander = lfo(.29 + .217 * j, start * 6.28)
    const freq = base * (1 + motion * (offset + (.0016 + .0011 * p.shine) * wander))
    const part = varSaw(freq, start, .044 + .032 * (j % 3))
    bank = bank + pan(part, pos) * (j < 2 ? .76 : .91)
  }
  const sweep = env([.36, 1, .68, .2], [p.atk + .003, p.dur * .8, p.rel + .022], [-1, -1.7, -1])
  const wide = rlpf(hp(bank, 154), p.cut * sweep + 310, .81)
  const spark = bp(wide, 3100, 1.18) * .92 + hp(wide, 4250) * .44

  // Shine blends in a wide octave pair and brings out the high partials.
  const octaves = [saw(base * (2 - .026 * motion)), saw(base * (2 + .022 * motion))]
  const light = hp(lp(octaves, p.cut * (.66 + sweep * .55)), 1440)
  const air = bp(light, 3850, 1.12) * .71 + hp(light, 3120) * .39
  const chest = hp(wide, 308) - bp(wide, 811, 1.16) * .49
  const dry = sat((wide + spark) * .38)
  const bright = sat((chest + spark * 1.41) * .29) + air * 1.28 + hp(light, 4220) * 1.03
  const x = (dry + (bright - dry) * p.shine) * a * p.amp * layers
  out(12, x)
  out(14, x * p.send)
})

synth('arwater', { amp: .22, freq: 220, cut: 1100, pan: 0, atk: .009, dur: .116, rel: .11, send: .53 }, p => {
  // The opening pluck gets its attack from the pitch bend and filter envelope.
  const pitch = p.freq * env([1.018, 1], [.046], -2)
  const a = env([0, 1, .38, 0], [p.atk, p.dur, p.rel], [-.4, -1.53, -3.2], true)
  const shade = env([1, .39, .2], [.077, .17], -1.6)
  const wood = sin(pitch, .29 * shade * sin(2.004 * pitch)) + .21 * sin(pitch * 2.002, .75)
  const throat = sin(3 * pitch, .4) * .13 + .14 * saw(pitch * 1.009) + .14 * saw(pitch * .996)
  const bright = bp(saw(2.003 * pitch), 2620, .65) * .34
  const sound = sat((wood + throat + bright) * 1.13)
  const lowpass = rlpf(sound, p.cut * shade + 240, .75)
  const x = pan(lowpass * a * p.amp, p.pan)
  out(12, x)
  out(14, x * p.send)
})

synth('arsweep', { amp: 1, dur: 7.68 }, p => {
  // These two envelopes control the master's high-pass cutoff and reverb return.
  const t = p.dur
  const rise = env(
    [0, .014, .049, .128, .39, .69, .69, 0],
    [.21 * t, .26 * t, .209 * t, .159 * t, .153 * t, .007 * t, .002 * t],
    [1, 1, 1, 1, 1, 0, 0]
  )
  const clear = env([0, .03, 1, 1, 0], [.926 * t, .074 * t, .65, 1.35], [1, 1, 0, -1.7], true)
  out(22, [rise * p.amp, clear])
})

synth('ardrone', { amp: .17, freq: 49, dur: 7.68, depth: .34, finish: 1 }, p => {
  // Depth sets the dip after the first chord. Finish sets the following swell.
  const f = p.freq
  const t = p.dur
  const a = env(
    [0, 1, .87, p.depth, .58 * p.finish, p.finish, 0],
    [.18, .126 * t, .177 * t, .23 * t, .385 * t, .55], [-1, -1, -1, .3, 1, -2], true
  )
  const wave = sin(f) + .184 * sin(2 * f + .011) + .053 * sin(3 * f)
  out(12, pan(wave * p.amp * a))
})

synth('arpearl', { amp: .325, freq: 392, pan: 0, send: .15, cut: 1740 }, p => {
  // Bloom fades the bright harmonics faster than the fundamental.
  const bloom = env([1, .21, 0], [.025, .105], -2)
  const a = env([0, 1, .75, .19, 0], [.002, .03, .072, .062], [-1, -1, -1, -2.5], true)
  const f = p.freq * (1 + bloom * .017)
  let x = sin(f, .038 * bloom * sin(f * 3)) + .11 * sin(f * 2, .3) + .052 * sin(f * 3, .98)
  x = x + bloom * (.063 * sin(f * 4) + .04 * sin(f * 5))
  const dry = pan(lp(x, p.cut) * a * p.amp, p.pan)
  out(12, dry)
  out(14, dry * p.send)
})

synth('argrain', { amp: .28, freq: 123 }, p => {
  // A short descending tom with a thin noise attack.
  const f = p.freq * env([1.37, 1, .78, .51, .42], [.015, .03, .03, .022], -.5)
  const a = env([0, 1, .88, 0], [.004, .041, .058], [-1, -1, -1.7], true)
  const dry = sat(1.11 * sin(f, .38)) + .079 * hp(noise(), 3150) * env([1, 0], [.025], -3)
  out(8, pan(dry * p.amp * a))
})

synth('arfall', { amp: .245, freq: 36.71, dur: .36 }, p => {
  // Only the second swell stretches on longer notes.
  const t = p.dur
  const extra = max(t - .36, 0)
  const f = p.freq * env(
    [3.62, 2.01, 1.56, 1.07, 1, .76, .84, 1.06, .87, 1.04, 1.01],
    [.027, .016, .021, .053, .031, .034, .029, .028, .029, .09 + extra], -.28
  )
  const a = env(
    [0, .35, 1.14, 1, .48, .68, .39, .34, .18, 0],
    [.016, .023, .067, .039, .059, .03 + extra, .039, .064, .03],
    [1, 0, 0, -1, -1, 0, 0, 0, -1], true
  )
  const tone = sin(f) + .145 * sin(f * 2, .24) + .139 * sin(p.freq * 3, .5)
  out(10, pan(tone * a * p.amp))
})

synth('arcall', { amp: .21, freq: 146.83, dur: .36, cut: 1990, send: .18, spread: 1 }, p => {
  const t = p.dur
  const f = p.freq * env([1.029, .981, 1.003, .992], [.036, .073, .163], -.45)
  const [drift, layers] = voices()
  const d = p.spread * drift
  const a = env([0, .86, 1, .72, .28, 0], [.027, .069, .073, .041, t - .21], [-.7, -1, .3, -1, -2.3], true)
  const body = saw(f) + .53 * saw(1.997 * f) + .31 * saw(3.017 * f)
  const reed = [
    saw(f * (1 - .016 * d)) + .61 * saw(f * (2 + .024 * d)),
    saw(f * (1 + .013 * d)) + .61 * saw(f * (2 - .033 * d))
  ]
  const chorus = body * .39 + layers * reed * .58
  const air = lp([noise(), noise()], 6630)
  const grit = hp(lp(air, 8300), 3180)
  const rasp = sat(chorus * 1.35 + air * .45)
  const side = bp(rasp[0], 1010, .54) * .83 + bp(rasp[0], 353, .37) * .95
  const chest = bp(body, 715, .56) * .74 + bp(body, 1470, .66) * 1.71
  const voice = (chest * .66 + hp(lp(chorus, 3200), 112) * .56 + bp(rasp, 1120, .4) * .68 + [side, -side]) * a

  // Separate the wooden tick from the vowel. Cut tunes the vowel's resonance.
  const front = env([0, 1, 0], [.001, .016], [0, -2.5])
  const stick = pan((.39 * sin(2640) + .34 * sin(3345) + .4 * hp(lp(noise(), 6900), 2110)) * front)
  const burst = env([0, .11, .26, 1, .95, .37, .11, 0], [.011, .052, .021, .024, .021, .052, .051], [0, 0, 1, 0, -1, -.5, -1])
  const vowel = bp(noise() + saw(f * 2) * .7, p.cut * env([.9, 1, 1.035, .85], [.071, .031, .091], -.3), .163)
  const steam = bp(air, 3850, .43) * .94 + bp(air, 7740, .094) * .84 + grit * .32
  const tail = env([.23, .33, .79, .64, 0], [.034, .14, t - .206, .043], [-1, 0, -1, 0])
  const x = p.amp * (voice + stick * .78 + burst * (pan(vowel * 2.84) + steam * .62) + bp(air, 4820, .54) * tail * .54)
  out(12, x)
  out(14, x * p.send)
})

synth('arwhoop', { amp: .17, freq: 440, dur: .24, cut: 3700, spread: 1, send: .25 }, p => {
  // Keep the central pitch steady while the stereo octave drifts.
  const t = p.dur
  const [drift, layers] = voices()
  const d = drift * p.spread
  const f = p.freq * env([1.015, 1, 1], [.036, t - .036], -1)
  const a = env([0, 1, .82, .62, 0], [.026, t * .56, t * .44 - .026, .086], [-1.3, -1, -1, -2.3], true)
  const left = sin(f * (1 - .0041 * d), .78) + .43 * saw(f * (1 - .013 * d)) + .37 * saw(f * (2 + .018 * d))
  const right = sin(f * (1 + .0046 * d), 3.69) + .43 * saw(f * (1 + .014 * d)) + .37 * saw(f * (2 - .021 * d))
  const spread = lp([left, right], p.cut) * layers
  const side = (spread[0] - spread[1]) * .34
  const x = (spread * .48 + [side, -side] + pan(.235 * sin(f, .29) + .11 * sin(2 * f))) * p.amp * a
  out(12, x)
  out(14, x * p.send)
})
