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
	r.tail = 0.25 * sin(t * 2.3)
	r.head = 0.05 * sin(t * 0.9)
	match state:
		"walk", "run":
			var spd := 7.0 if state == "walk" else 12.0
			var amp := 0.35 if state == "walk" else 0.6
			var ph := t * spd
			r.leg_ff = sin(ph) * amp
			r.leg_bb = sin(ph) * amp
			r.leg_fb = -sin(ph) * amp
			r.leg_bf = -sin(ph) * amp
			r.head = 0.06 * sin(ph)
			off.y = -absf(sin(ph)) * (3.0 if state == "walk" else 12.0)
		"graze":
			r.head = 0.7 + 0.05 * sin(t * 3.0)
		"rear":
			r.body = -0.35
			r.leg_ff = -0.8
			r.leg_fb = -0.6
			r.head = -0.3
			off.y = -20.0
		"charge":
			var ph := t * 14.0
			r.head = 0.45
			r.leg_ff = sin(ph) * 0.7
			r.leg_bb = sin(ph) * 0.7
			r.leg_fb = -sin(ph) * 0.7
			r.leg_bf = -sin(ph) * 0.7
		"lie":
			for k in ["leg_ff", "leg_fb", "leg_bf", "leg_bb"]:
				r[k] = -1.3
			off.y = 80.0
		_:
			r.head = 0.05 * sin(t * 0.9) + 0.03 * sin(t * 2.7)
	return {"rot": r, "off": off, "root_rot": 0.0}


static func _creature(state: String, t: float, p: Dictionary) -> Dictionary:
	var r := {}
	var off := Vector2(0, -6.0 * sin(t * 1.4))
	var root_rot := 0.02 * sin(t * 0.9)
	r.head = 0.06 * sin(t * 1.1)
	r.jaw = 0.1 + 0.08 * sin(t * 2.0)
	r.tail = 0.2 * sin(t * 1.7)
	r.wing_f = 0.15 * sin(t * 2.0)
	r.wing_b = -0.15 * sin(t * 2.0)
	match state:
		"attack", "lunge":
			var k := fmod(t * 1.2, 1.0)
			off.x = 60.0 * sin(k * PI)
			r.head = 0.3 * sin(k * PI)
			r.jaw = 0.6 * sin(k * PI)
		"roar":
			r.jaw = 0.7
			r.head = -0.2
			off = Vector2(0, 3.0 * sin(t * 40.0))
		"fly":
			r.wing_f = 0.8 * sin(t * 6.0)
			r.wing_b = -0.8 * sin(t * 6.0)
			off.y = -20.0 + 15.0 * sin(t * 3.0)
		"defeated", "lie":
			root_rot = -0.3
			r.head = 0.5
			r.jaw = 0.2
		"dance_on":
			r.head = 0.15 * sin(t * 4.0)
			off.y = 10.0 * absf(sin(t * 4.0))
	return {"rot": r, "off": off, "root_rot": root_rot}
