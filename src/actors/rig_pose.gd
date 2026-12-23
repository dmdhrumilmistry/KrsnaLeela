class_name RigPose
extends RefCounted
## Procedural animation for cut-out rigs. Returns, for a moment in time, the
## rotation (radians, 2D screen convention: positive = clockwise for a figure
## facing right) of every part plus a root offset. Shared by the 3D figures and
## the 2D dialogue portraits so they always move alike.
##
## For a limb hanging down, a NEGATIVE angle swings it forward (toward where
## the figure faces). For the torso and head, a POSITIVE angle leans forward.

const BIPED_STATES := ["idle", "walk", "run", "talk", "flute", "lift", "dance", "bow", "sit", "wave", "jump", "cry", "laugh",
	"carry", "point", "fight", "lie", "sleep", "crawl", "hug", "fly", "think", "kneel", "pray", "churn", "throw", "cheer", "scared", "hold", "sway"]
const QUAD_STATES := ["idle", "walk", "trot", "run", "gallop", "graze", "chew", "ruminate", "drink", "nuzzle", "greet",
	"play", "frolic", "rear", "charge", "sleep", "rest", "lie", "look"]
const CREATURE_STATES := ["idle", "walk", "strut", "dance", "display", "peck", "attack", "lunge", "roar", "hiss",
	"fly", "flap", "coil", "sway", "dance_on", "defeated", "lie"]


static func pose(kind: String, state: String, t: float, p := {}) -> Dictionary:
	match kind:
		"quadruped":
			return _quad(state, t, p)
		"creature":
			return _creature(state, t, p)
	return _biped(state, t, p)


static func _biped(state: String, t: float, p: Dictionary) -> Dictionary:
	var r := {}
	var off := Vector2.ZERO
	var root_rot := 0.0
	var breathe := sin(t * 2.1)
	# common idle baseline
	r.torso = 0.015 * breathe
	r.head = 0.02 * sin(t * 1.3 + 0.5)
	r.arm_f_up = 0.05 + 0.03 * sin(t * 1.7)
	r.arm_f_lo = -0.12
	r.arm_b_up = -0.04 + 0.03 * sin(t * 1.7 + 1.0)
	r.arm_b_lo = -0.12
	r.leg_f = 0.0
	r.leg_b = 0.0
	r.hair_back = 0.02 * sin(t * 1.9)
	r.hair_front = 0.0
	r.prop = 0.0
	off.y = -1.5 * maxf(breathe, 0.0)
	match state:
		"walk", "run":
			var spd := 9.0 if state == "walk" else 13.0
			var amp := 0.42 if state == "walk" else 0.7
			var ph := t * spd
			r.leg_f = sin(ph) * amp
			r.leg_b = -sin(ph) * amp
			r.arm_f_up = -sin(ph) * amp * 0.7
			r.arm_b_up = sin(ph) * amp * 0.7
			r.arm_f_lo = -0.25 - maxf(0.0, -sin(ph)) * 0.4
			r.arm_b_lo = -0.25 - maxf(0.0, sin(ph)) * 0.4
			r.torso = 0.05 if state == "walk" else 0.16
			r.head = -0.02
			r.hair_back = -0.08 - 0.04 * sin(ph * 2.0)
			off.y = -absf(sin(ph)) * (6.0 if state == "walk" else 14.0)
		"talk":
			r.head = 0.04 * sin(t * 5.0) + 0.03
			r.arm_f_up = -0.35 + 0.15 * sin(t * 2.3)
			r.arm_f_lo = -0.7 + 0.2 * sin(t * 3.1)
		"flute":
			# both hands raised to the mouth, flute held across to the right
			r.torso = 0.02 * breathe - 0.03
			r.head = 0.12 + 0.04 * sin(t * 1.6)
			r.arm_f_up = -1.25 + 0.03 * sin(t * 3.0)
			r.arm_f_lo = -1.55
			r.arm_b_up = -1.05 + 0.03 * sin(t * 3.0 + 1.0)
			r.arm_b_lo = -1.85
			r.leg_f = -0.12
			r.leg_b = 0.18
			r.hair_back = 0.04 * sin(t * 1.2)
			off.y = -2.0 * sin(t * 1.6)
		"lift":
			# one hand raised high, holding up the hill on the little finger.
			# The arm goes up and back: with anime proportions a forward arm
			# would cross in front of the face.
			# upper arm swings out and up, forearm continues straight up so the
			# hand stands clear of the head
			r.arm_f_up = 2.55 + 0.02 * sin(t * 2.0)
			r.arm_f_lo = 0.5
			r.prop = -1.2
			r.arm_b_up = 0.35
			r.arm_b_lo = -1.4
			r.head = -0.08
			r.torso = -0.04
			r.leg_f = -0.15
			r.leg_b = 0.15
		"dance":
			var b := t * 4.6
			r.torso = 0.12 * sin(b)
			r.head = -0.1 * sin(b + 0.6)
			r.arm_f_up = -2.2 + 0.6 * sin(b)
			r.arm_f_lo = -0.9 + 0.5 * sin(b * 2.0)
			r.arm_b_up = -1.4 - 0.6 * sin(b)
			r.arm_b_lo = -1.2 - 0.4 * cos(b * 2.0)
			r.leg_f = 0.35 * maxf(0.0, sin(b))
			r.leg_b = -0.35 * maxf(0.0, -sin(b))
			r.hair_back = -0.12 * sin(b)
			off.y = -absf(sin(b)) * 14.0
		"bow", "pray":
			var deep := 0.55 if state == "bow" else 0.12
			r.torso = deep
			r.head = 0.25
			r.arm_f_up = -0.9
			r.arm_f_lo = -1.2
			r.arm_b_up = -0.8
			r.arm_b_lo = -1.35
		"kneel":
			r.leg_f = -1.45
			r.leg_b = 0.9
			r.torso = 0.12
			r.head = 0.1
			r.arm_f_up = -0.6
			r.arm_f_lo = -1.4
			off.y = 90.0
		"sit":
			r.leg_f = -1.45
			r.leg_b = -1.35
			r.torso = 0.04 * breathe
			r.arm_f_up = -0.4
			r.arm_f_lo = -0.6
			off.y = 120.0
		"wave":
			r.arm_f_up = -2.65
			r.arm_f_lo = -0.35 + 0.45 * sin(t * 9.0)
			r.head = -0.05
		"cheer":
			r.arm_f_up = -2.7 + 0.15 * sin(t * 8.0)
			r.arm_b_up = -2.5 + 0.15 * sin(t * 8.0 + 1.0)
			r.arm_f_lo = -0.2
			r.arm_b_lo = -0.2
			off.y = -absf(sin(t * 8.0)) * 18.0
		"jump":
			off.y = -absf(sin(t * 6.0)) * 60.0
			r.leg_f = -0.5
			r.leg_b = 0.3
			r.arm_f_up = -2.4
			r.arm_b_up = -2.2
		"cry":
			r.head = 0.28 + 0.03 * sin(t * 9.0)
			r.arm_f_up = -1.2
			r.arm_f_lo = -2.1
			r.torso = 0.12
			off.y = 1.5 * sin(t * 9.0)
		"laugh":
			r.head = -0.18 + 0.05 * sin(t * 14.0)
			r.torso = -0.06 + 0.03 * sin(t * 14.0)
			r.arm_f_up = -0.5
			r.arm_f_lo = -1.3
			off.y = -absf(sin(t * 14.0)) * 4.0
		"carry":
			r.arm_f_up = -2.75
			r.arm_f_lo = -0.6
			r.arm_b_up = -2.6
			r.arm_b_lo = -0.7
		"hold":
			r.arm_f_up = -0.9
			r.arm_f_lo = -0.9
			r.arm_b_up = -0.8
			r.arm_b_lo = -1.0
		"churn":
			var c := sin(t * 6.0)
			r.arm_f_up = -0.9 + 0.35 * c
			r.arm_f_lo = -1.0 - 0.3 * c
			r.arm_b_up = -0.9 - 0.35 * c
			r.arm_b_lo = -1.0 + 0.3 * c
			r.torso = 0.15
		"point":
			r.arm_f_up = -1.55
			r.arm_f_lo = -0.05
			r.head = -0.04
		"throw":
			var k := fmod(t * 1.6, 1.0)
			r.arm_f_up = lerpf(1.2, -2.2, smoothstep(0.4, 0.6, k))
			r.arm_f_lo = -0.2
			r.torso = lerpf(-0.2, 0.2, smoothstep(0.4, 0.6, k))
		"fight":
			var k := sin(t * 7.0)
			r.arm_f_up = -1.4 + 0.5 * k
			r.arm_f_lo = -1.6 - 0.6 * maxf(0.0, -k)
			r.arm_b_up = -1.0 - 0.3 * k
			r.arm_b_lo = -1.9
			r.leg_f = -0.35
			r.leg_b = 0.35
			r.torso = 0.15
			off.y = 10.0
		"hug":
			r.arm_f_up = -1.4
			r.arm_f_lo = -0.8
			r.arm_b_up = -1.3
			r.arm_b_lo = -0.9
			r.torso = 0.12
		"think":
			r.arm_f_up = -0.6
			r.arm_f_lo = -2.3
			r.head = 0.08 + 0.03 * sin(t * 1.1)
		"scared":
			r.arm_f_up = -1.8
			r.arm_f_lo = -1.9
			r.arm_b_up = -1.5
			r.arm_b_lo = -2.0
			r.torso = -0.1
			off.y = 2.0 * sin(t * 30.0)
		"lie", "sleep":
			root_rot = -PI * 0.5
			off = Vector2(-150, 200)
			r.arm_f_up = -0.2
		"crawl":
			var ph := t * 6.0
			r.torso = 1.25
			r.head = -0.9
			r.arm_f_up = -1.2 + 0.35 * sin(ph)
			r.arm_b_up = -1.2 - 0.35 * sin(ph)
			r.arm_f_lo = 0.1
			r.arm_b_lo = 0.1
			r.leg_f = -1.4 - 0.3 * sin(ph)
			r.leg_b = -1.4 + 0.3 * sin(ph)
			off.y = 70.0
		"fly":
			off.y = -40.0 + 14.0 * sin(t * 2.0)
			r.arm_f_up = -0.8
			r.arm_b_up = -0.6
			r.leg_f = 0.3
			r.leg_b = 0.5
		"sway":
			r.torso = 0.06 * sin(t * 1.5)
			r.head = -0.06 * sin(t * 1.5 + 0.4)
			r.arm_f_up = -0.3 + 0.1 * sin(t * 1.5)
	var ls: float = p.get("leg_scale", 1.0)
	if ls != 1.0:
		r.leg_f *= ls
		r.leg_b *= ls
	return {"rot": r, "off": off, "root_rot": root_rot}


static func _quad(state: String, t: float, p: Dictionary) -> Dictionary:
	var r := {}
	var off := Vector2.ZERO
	var root_rot := 0.0
	var breathe := sin(t * 1.9)
	# Periodic natural tail-swish burst (calm pendulum + occasional brisk fly-flick)
	var flick_gate := smoothstep(0.68, 0.96, sin(t * 0.52 + 0.7))
	var tail_swish := 0.14 * sin(t * 1.8) + flick_gate * 0.48 * sin(t * 13.5)
	r.body = 0.008 * breathe
	r.tail = tail_swish
	r.head = 0.03 * sin(t * 0.85) + 0.015 * breathe
	r.leg_ff = 0.0
	r.leg_fb = 0.0
	r.leg_bf = 0.0
	r.leg_bb = 0.0
	match state:
		"walk":
			# True 4-beat lateral-sequence quadruped walk: LH -> LF -> RH -> RF
			var ph := t * 6.8
			var s_bf := sin(ph)                        # near hind (LH)
			var s_ff := sin(ph - PI * 0.5)             # near front (LF)
			var s_bb := sin(ph - PI)                   # far hind (RH)
			var s_fb := sin(ph - PI * 1.5)             # far front (RF)
			r.leg_bf = -s_bf * 0.30
			r.leg_ff = -s_ff * 0.32
			r.leg_bb = -s_bb * 0.30
			r.leg_fb = -s_fb * 0.32
			# Subtle spine rock & double-frequency head counterbalance nod
			r.body = 0.018 * sin(ph * 2.0)
			r.head = 0.055 * sin(ph * 2.0 + 0.4) + 0.03
			r.tail = -0.18 + 0.22 * sin(ph - 0.6)
			off.y = -absf(sin(ph * 2.0)) * 3.5
		"trot":
			# Crisp 2-beat diagonal pair trot: (LF + RH) vs (RF + LH) with suspension bounce
			var ph := t * 10.2
			var d1 := sin(ph)
			r.leg_ff = -d1 * 0.48
			r.leg_bb = -d1 * 0.46
			r.leg_fb = d1 * 0.48
			r.leg_bf = d1 * 0.46
			r.body = 0.028 * cos(ph * 2.0)
			r.head = -0.12 + 0.06 * sin(ph * 2.0)
			r.tail = -0.34 + 0.20 * sin(ph * 2.0)
			off.y = -maxf(0.0, absf(d1) - 0.15) * 14.0
		"run", "gallop":
			# 4-beat asymmetric gallop with dramatic pitch rocking & airborne collection
			var ph := t * 12.6
			r.leg_bb = -sin(ph) * 0.68
			r.leg_bf = -sin(ph - 0.48) * 0.70
			r.leg_fb = -sin(ph - 1.55) * 0.74
			r.leg_ff = -sin(ph - 2.02) * 0.76
			r.body = 0.11 * sin(ph - 0.85)
			r.head = -0.14 - 0.10 * sin(ph - 0.6)
			r.tail = -0.68 + 0.16 * sin(ph * 2.0)
			off.y = -maxf(0.0, sin(ph - 0.25)) * 22.0
		"graze":
			# Lowered neck with gentle side-to-side nibbling & occasional fly-swish
			var chew := sin(t * 5.2)
			r.head = 0.68 + 0.06 * sin(t * 2.1) + 0.025 * chew
			r.body = 0.025 + 0.01 * breathe
			r.leg_ff = -0.10
			r.leg_fb = 0.08
			r.tail = tail_swish * 1.15
		"chew", "ruminate":
			# Calm standing rumination: rhythmic gentle jaw/head chew bob & serene tail swing
			var chew := sin(t * 4.4)
			r.head = 0.10 + 0.045 * chew + 0.02 * sin(t * 1.1)
			r.body = 0.012 * breathe
			r.tail = 0.18 * sin(t * 1.5)
			off.y = -1.2 * maxf(breathe, 0.0)
		"drink":
			# Head bent deep toward the river surface with gentle sipping dips
			var sip := maxf(0.0, sin(t * 2.8))
			r.head = 0.82 + 0.06 * sip
			r.body = 0.06
			r.leg_ff = -0.20
			r.leg_fb = 0.16
			r.leg_bf = 0.08
			r.tail = 0.14 * sin(t * 1.3)
			off.y = 4.0
		"nuzzle", "greet":
			# Affectionate dipping bow + joyful rapid tail wag
			var nod := sin(t * 3.1)
			r.head = 0.34 + 0.14 * nod
			r.body = 0.025 * nod
			r.tail = -0.35 + 0.42 * sin(t * 9.0)
			off.y = -2.5 * maxf(0.0, -nod)
		"play", "frolic":
			# Lively calf hop/kick-up bounce & high wagging tail
			var ph := t * 7.8
			var hop := maxf(0.0, sin(ph))
			r.body = -0.14 * sin(ph)
			r.head = -0.18 + 0.14 * cos(ph)
			r.leg_ff = -0.52 * hop
			r.leg_fb = -0.36 * hop
			r.leg_bf = 0.44 * maxf(0.0, -sin(ph))
			r.leg_bb = 0.32 * maxf(0.0, -sin(ph))
			r.tail = -0.78 + 0.32 * sin(ph * 2.0)
			off.y = -hop * 28.0
		"rear":
			# Dramatic arched-up rearing with tucked forelegs & grounded hind legs
			var sway := sin(t * 3.6)
			r.body = -0.36 + 0.04 * sway
			r.leg_ff = -0.68 + 0.16 * sin(t * 8.0)
			r.leg_fb = -0.50 - 0.14 * sin(t * 8.0)
			r.leg_bf = 0.34
			r.leg_bb = 0.30
			r.head = -0.16 + 0.06 * sway
			r.tail = -0.38 + 0.16 * sway
			off.y = -4.0 - 3.0 * maxf(0.0, sway)
		"charge":
			# Fierce lowered-head horns-forward charge gallop with clear powerful strides
			var ph := t * 14.0
			r.body = 0.06 + 0.06 * sin(ph - 0.7)
			r.head = 0.42 + 0.05 * sin(ph)
			r.leg_ff = -sin(ph - 1.9) * 0.56
			r.leg_fb = -sin(ph - 1.4) * 0.54
			r.leg_bf = -sin(ph - 0.4) * 0.54
			r.leg_bb = -sin(ph) * 0.52
			r.tail = -0.68 + 0.20 * sin(ph * 2.0)
			off.y = -maxf(0.0, sin(ph - 0.2)) * 12.0
		"sleep", "rest":
			# Tucked legs folded neatly resting on the ground, relaxed low head, slow breathing
			var sb := sin(t * 1.15)
			r.leg_ff = 1.28
			r.leg_fb = 1.22
			r.leg_bf = -1.16
			r.leg_bb = -1.12
			r.head = 0.44 + 0.03 * sb
			r.body = 0.015 * sb
			r.tail = 0.18
			off.y = 104.0 + 1.5 * sb
		"lie":
			# Calm recumbent resting pose grounded on meadow grass with alert raised head
			var sb := sin(t * 1.35)
			r.leg_ff = 1.26
			r.leg_fb = 1.20
			r.leg_bf = -1.14
			r.leg_bb = -1.10
			r.head = 0.06 + 0.04 * sin(t * 0.9)
			r.body = 0.012 * sb
			r.tail = 0.14 + 0.10 * sin(t * 1.7)
			off.y = 102.0
		"look":
			# Alert lifted-head gaze scanning softly up and down
			var scan := sin(t * 1.4)
			r.head = -0.22 + 0.10 * scan
			r.body = -0.02
			r.leg_ff = -0.05
			r.leg_bb = 0.05
			r.tail = -0.18 + 0.10 * sin(t * 2.2)
		_:
			# Natural idle: subtle weight shift, gentle breathing, occasional fly-swish
			var shift := sin(t * 0.65)
			r.body = 0.010 * breathe
			r.head = 0.04 * sin(t * 0.9) + 0.025 * sin(t * 2.5)
			r.leg_ff = 0.02 * shift
			r.leg_bf = -0.02 * shift
			r.tail = tail_swish
			off.y = -1.5 * maxf(breathe, 0.0)
	return {"rot": r, "off": off, "root_rot": root_rot}


static func _creature(state: String, t: float, p: Dictionary) -> Dictionary:
	var r := {}
	var breathe := sin(t * 1.7)
	var off := Vector2(0, -4.5 * breathe)
	var root_rot := 0.015 * sin(t * 0.9)
	r.body = 0.01 * breathe
	r.head = 0.05 * sin(t * 1.1)
	r.jaw = 0.06 + 0.05 * sin(t * 1.8)
	r.tail = 0.14 * sin(t * 1.4)
	r.wing_f = 0.06 * sin(t * 1.8)
	r.wing_b = -0.06 * sin(t * 1.8)
	r.leg_f = 0.0
	r.leg_b = 0.0
	r.arm_f = 0.08 * sin(t * 2.2)
	r.arm_b = -0.08 * sin(t * 2.2)
	r.hair_front = 0.06 * sin(t * 3.0)
	match state:
		"walk", "strut":
			# Proud avian/creature strut: alternating legs + classic head-bob + swaying train
			var ph := t * (7.2 if state == "walk" else 5.6)
			var st := sin(ph)
			r.leg_f = -st * 0.34
			r.leg_b = st * 0.34
			r.head = -0.08 + 0.12 * sin(ph * 2.0)
			r.body = 0.03 * cos(ph * 2.0)
			r.tail = 0.08 + 0.16 * sin(ph)
			r.wing_f = 0.08 * sin(ph * 2.0)
			r.wing_b = -0.08 * sin(ph * 2.0)
			off.y = -absf(st) * 7.0
		"dance", "display":
			# Peacock courtship display & joyful rhythmic dance (lifted proud train!)
			var b := t * 4.4
			var shim := sin(t * 14.0)
			r.body = -0.08 + 0.06 * sin(b)
			r.head = -0.14 + 0.10 * cos(b * 2.0)
			r.tail = 0.44 + 0.14 * sin(b) + 0.035 * shim
			r.wing_f = -0.28 + 0.22 * sin(b * 2.0)
			r.wing_b = 0.28 - 0.22 * sin(b * 2.0)
			r.leg_f = -0.22 * maxf(0.0, sin(b))
			r.leg_b = -0.22 * maxf(0.0, -sin(b))
			off.y = -absf(sin(b)) * 12.0
		"peck":
			# Quick rhythmic dipping peck toward the ground (tail balances upward)
			var k := fmod(t * 1.15, 1.0)
			var dip := pow(maxf(0.0, sin(k * PI)), 3.0)
			r.head = 0.62 * dip
			r.body = 0.18 * dip
			r.jaw = 0.24 * dip
			r.tail = 0.18 * dip
			off.y = 4.0 * dip
		"attack", "lunge":
			# Wind-up recoil followed by fast snapping lunge with gaping jaw & wing flare
			var k := fmod(t * 1.25, 1.0)
			var wind := -smoothstep(0.0, 0.35, k) * (1.0 - smoothstep(0.35, 0.48, k))
			var snap := smoothstep(0.42, 0.62, k) * (1.0 - smoothstep(0.75, 1.0, k))
			off.x = 26.0 * wind + 74.0 * snap
			off.y = -12.0 * snap
			r.body = -0.08 * wind + 0.16 * snap
			r.head = -0.16 * wind + 0.28 * snap
			r.jaw = 0.72 * snap
			r.wing_f = 0.48 * snap - 0.2 * wind
			r.wing_b = -0.48 * snap + 0.2 * wind
			r.arm_f = -0.65 * snap
			r.arm_b = 0.45 * snap
		"roar", "hiss":
			# Fierce head throw-back, wide jaw, trembling tension & flared wings
			var tremor := sin(t * 38.0)
			r.head = -0.24 + 0.04 * sin(t * 8.0)
			r.jaw = 0.74 + 0.05 * tremor
			r.wing_f = -0.35 + 0.12 * sin(t * 12.0)
			r.wing_b = 0.35 - 0.12 * sin(t * 12.0)
			r.body = -0.08
			r.tail = -0.22 + 0.18 * sin(t * 9.0)
			r.arm_f = -0.5 + 0.12 * tremor
			r.arm_b = 0.5 - 0.12 * tremor
			off = Vector2(2.0 * tremor, 3.0 * sin(t * 32.0))
		"fly", "flap":
			# Powerful wing-beat cycle with counter-phase body lift
			var ph := t * 6.2
			var flap := sin(ph)
			r.wing_f = 0.85 * flap
			r.wing_b = -0.85 * flap
			r.leg_f = 0.38
			r.leg_b = 0.48
			r.head = -0.08 + 0.06 * cos(ph)
			r.tail = -0.12 + 0.10 * sin(ph - 0.5)
			r.arm_f = -0.4 + 0.35 * flap
			r.arm_b = 0.4 - 0.35 * flap
			off.y = -24.0 + 18.0 * sin(ph - 0.6)
		"coil", "sway":
			# Hypnotic cobra hood sway / sinuous breathing wave (kaliya)
			var w := sin(t * 2.1)
			r.body = 0.06 * w
			r.head = -0.10 * w + 0.04 * sin(t * 4.2)
			r.tail = -0.28 * sin(t * 2.1 + 1.1)
			r.hair_front = 0.12 * sin(t * 5.0)
			off.y = -8.0 * absf(sin(t * 1.05))
		"dance_on":
			var b := t * 4.2
			r.head = 0.16 * sin(b)
			r.body = 0.06 * cos(b)
			r.tail = 0.24 * sin(b + 0.8)
			off.y = 10.0 * absf(sin(b))
		"defeated", "lie":
			root_rot = -0.28
			r.head = 0.46
			r.jaw = 0.18
			r.wing_f = 0.30
			r.wing_b = -0.18
			r.tail = 0.20
			off.y = 26.0
	var js: float = p.get("jaw_scale", 1.0)
	if js != 1.0:
		r.jaw *= js
	return {"rot": r, "off": off, "root_rot": root_rot}
