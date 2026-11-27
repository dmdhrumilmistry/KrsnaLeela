class_name MeshGen
extends RefCounted
## Procedural low-poly geometry for the illustrated world.
##
## Every prop is built as an indexed vertex-coloured mesh. `Builder.commit()`
## produces the shaded mesh; `Builder.outline()` produces a twin whose normals
## are averaged by position, so the inverted-hull ink line never splits at hard
## edges.

class Builder:
	var verts := PackedVector3Array()
	var cols := PackedColorArray()
	var uvs := PackedVector2Array()
	var idx := PackedInt32Array()
	var flat := false

	func v(p: Vector3, c: Color, uv := Vector2.ZERO) -> int:
		verts.append(p)
		cols.append(c)
		uvs.append(uv)
		return verts.size() - 1

	## Triangle given counter-clockwise as seen from the outside.
	func tri(a: int, b: int, c: int) -> void:
		idx.append(a)
		idx.append(c)
		idx.append(b)

	func quad(a: int, b: int, c: int, d: int) -> void:
		tri(a, b, c)
		tri(a, c, d)

	func append(o: Builder, xf := Transform3D.IDENTITY, tint := Color.WHITE) -> void:
		var off := verts.size()
		for i in o.verts.size():
			verts.append(xf * o.verts[i])
			cols.append(o.cols[i] * tint)
			uvs.append(o.uvs[i] if i < o.uvs.size() else Vector2.ZERO)
		for i in o.idx:
			idx.append(i + off)

	func _normals_indexed() -> PackedVector3Array:
		var n := PackedVector3Array()
		n.resize(verts.size())
		for i in range(0, idx.size(), 3):
			var a := verts[idx[i]]
			var b := verts[idx[i + 1]]
			var c := verts[idx[i + 2]]
			var fn := (c - a).cross(b - a)
			n[idx[i]] += fn
			n[idx[i + 1]] += fn
			n[idx[i + 2]] += fn
		for i in n.size():
			n[i] = n[i].normalized() if n[i].length_squared() > 0.0 else Vector3.UP
		return n

	func commit() -> ArrayMesh:
		var arr := []
		arr.resize(Mesh.ARRAY_MAX)
		if flat:
			var fv := PackedVector3Array()
			var fc := PackedColorArray()
			var fnrm := PackedVector3Array()
			for i in range(0, idx.size(), 3):
				var a := verts[idx[i]]
				var b := verts[idx[i + 1]]
				var c := verts[idx[i + 2]]
				var fn := (c - a).cross(b - a).normalized()
				for k in 3:
					fv.append(verts[idx[i + k]])
					fc.append(cols[idx[i + k]])
					fnrm.append(fn)
			arr[Mesh.ARRAY_VERTEX] = fv
			arr[Mesh.ARRAY_NORMAL] = fnrm
			arr[Mesh.ARRAY_COLOR] = fc
		else:
			arr[Mesh.ARRAY_VERTEX] = verts
			arr[Mesh.ARRAY_NORMAL] = _normals_indexed()
			arr[Mesh.ARRAY_COLOR] = cols
			if uvs.size() == verts.size():
				arr[Mesh.ARRAY_TEX_UV] = uvs
			arr[Mesh.ARRAY_INDEX] = idx
		var m := ArrayMesh.new()
		if verts.size() > 0:
			m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
		return m

	## Outline twin: normals averaged over every vertex sharing a position.
	func outline() -> ArrayMesh:
		var fn_by_pos := {}
		for i in range(0, idx.size(), 3):
			var a := verts[idx[i]]
			var b := verts[idx[i + 1]]
			var c := verts[idx[i + 2]]
			var fn := (c - a).cross(b - a)
			if fn.length_squared() == 0.0:
				continue
			fn = fn.normalized()
			for k in 3:
				var key := _key(verts[idx[i + k]])
				fn_by_pos[key] = fn_by_pos.get(key, Vector3.ZERO) + fn
		var n := PackedVector3Array()
		n.resize(verts.size())
		for i in verts.size():
			var s: Vector3 = fn_by_pos.get(_key(verts[i]), Vector3.UP)
			n[i] = s.normalized() if s.length_squared() > 0.0 else Vector3.UP
		var arr := []
		arr.resize(Mesh.ARRAY_MAX)
		arr[Mesh.ARRAY_VERTEX] = verts
		arr[Mesh.ARRAY_NORMAL] = n
		arr[Mesh.ARRAY_INDEX] = idx
		var m := ArrayMesh.new()
		if verts.size() > 0:
			m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
		return m

	static func _key(p: Vector3) -> Vector3i:
		return Vector3i(roundi(p.x * 500.0), roundi(p.y * 500.0), roundi(p.z * 500.0))


# --------------------------------------------------------------------------
# Primitives
# --------------------------------------------------------------------------

## Surface of revolution. `profile` = Vector2(radius, height) from bottom to top.
## `colors` gives one colour per profile ring (or a single colour).
static func lathe(profile: PackedVector2Array, seg: int, colors: Array, wobble := 0.0, seed := 0) -> Builder:
	var b := Builder.new()
	var rng := RandomNumberGenerator.new()
	rng.seed = seed
	var rings := []
	for i in profile.size():
		var r := profile[i].x
		var y := profile[i].y
		var col: Color = colors[min(i, colors.size() - 1)]
		var ring := []
		if r <= 0.0001:
			ring.append(b.v(Vector3(0, y, 0), col))
		else:
			for s in seg:
				var a := TAU * s / seg
				var rr := r * (1.0 + (rng.randf() - 0.5) * wobble)
				ring.append(b.v(Vector3(cos(a) * rr, y, sin(a) * rr), col))
		rings.append(ring)
	for i in rings.size() - 1:
		var r0: Array = rings[i]
		var r1: Array = rings[i + 1]
		for s in seg:
			var s1 := (s + 1) % seg
			if r0.size() == 1:
				b.tri(r0[0], r1[s], r1[s1])
			elif r1.size() == 1:
				b.tri(r0[s], r1[0], r0[s1])
			else:
				b.quad(r0[s], r1[s], r1[s1], r0[s1])
	# caps
	var first: Array = rings[0]
	if first.size() > 1:
		var c := b.v(Vector3(0, profile[0].y, 0), colors[0])
		for s in seg:
			b.tri(c, first[s], first[(s + 1) % seg])
	var last: Array = rings[rings.size() - 1]
	if last.size() > 1:
		var c2 := b.v(Vector3(0, profile[profile.size() - 1].y, 0), colors[colors.size() - 1])
		for s in seg:
			b.tri(c2, last[(s + 1) % seg], last[s])
	return b


## Lumpy sphere (canopies, bushes, rocks, hills).
static func blob(radius: Vector3, rings: int, seg: int, col: Color, noise_amp := 0.18, seed := 1, col_fn := Callable()) -> Builder:
	var b := Builder.new()
	var noise := FastNoiseLite.new()
	noise.seed = seed
	noise.frequency = 1.4
	var grid := []
	for i in rings + 1:
		var phi := PI * i / rings
		var row := []
		if i == 0 or i == rings:
			var p := Vector3(0, cos(phi), 0)
			var d := 1.0 + noise.get_noise_3dv(p * 1.3) * noise_amp
			var pos := p * radius * d
			row.append(b.v(pos, col_fn.call(pos, p) if col_fn.is_valid() else col))
		else:
			for s in seg:
				var th := TAU * s / seg
				var p := Vector3(sin(phi) * cos(th), cos(phi), sin(phi) * sin(th))
				var d := 1.0 + noise.get_noise_3dv(p * 1.3) * noise_amp
				var pos := p * radius * d
				row.append(b.v(pos, col_fn.call(pos, p) if col_fn.is_valid() else col))
		grid.append(row)
	for i in rings:
		var r0: Array = grid[i]
		var r1: Array = grid[i + 1]
		for s in seg:
			var s1 := (s + 1) % seg
			if r0.size() == 1:
				b.tri(r0[0], r1[s1], r1[s])
			elif r1.size() == 1:
				b.tri(r0[s], r0[s1], r1[0])
			else:
				b.quad(r0[s], r0[s1], r1[s1], r1[s])
	return b


static func box(size: Vector3, col: Color, top_col = null) -> Builder:
	var b := Builder.new()
	b.flat = true
	var h := size * 0.5
	var tc: Color = top_col if top_col != null else col
	var p := [
		Vector3(-h.x, -h.y, -h.z), Vector3(h.x, -h.y, -h.z), Vector3(h.x, h.y, -h.z), Vector3(-h.x, h.y, -h.z),
		Vector3(-h.x, -h.y, h.z), Vector3(h.x, -h.y, h.z), Vector3(h.x, h.y, h.z), Vector3(-h.x, h.y, h.z)]
	var i := []
	for k in 8:
		i.append(b.v(p[k], tc if p[k].y > 0 else col))
	b.quad(i[4], i[5], i[6], i[7]) # front +z
	b.quad(i[1], i[0], i[3], i[2]) # back
	b.quad(i[0], i[4], i[7], i[3]) # left
	b.quad(i[5], i[1], i[2], i[6]) # right
	b.quad(i[7], i[6], i[2], i[3]) # top
	b.quad(i[0], i[1], i[5], i[4]) # bottom
	return b


## Tapered, gently bent cylinder from `a` to `b` (trunks, branches, posts).
static func limb(a: Vector3, bpos: Vector3, r0: float, r1: float, col: Color, seg := 7, bend := Vector3.ZERO) -> Builder:
	var out := Builder.new()
	var steps := 4
	var rings := []
	var axis := (bpos - a)
	var up := axis.normalized()
	var side := up.cross(Vector3.FORWARD if absf(up.dot(Vector3.FORWARD)) < 0.9 else Vector3.RIGHT).normalized()
	var fwd := side.cross(up).normalized()
	for i in steps + 1:
		var t := float(i) / steps
		var c := a + axis * t + bend * sin(t * PI)
		var r := lerpf(r0, r1, t)
		var ring := []
		for s in seg:
			var ang := TAU * s / seg
			ring.append(out.v(c + (side * cos(ang) + fwd * sin(ang)) * r, col.darkened(0.05 * (1.0 - t))))
		rings.append(ring)
	for i in steps:
		for s in seg:
			var s1 := (s + 1) % seg
			out.quad(rings[i][s], rings[i + 1][s], rings[i + 1][s1], rings[i][s1])
	var top := out.v(bpos + bend * 0.0, col)
	for s in seg:
		out.tri(top, rings[steps][(s + 1) % seg], rings[steps][s])
	return out


## Heightfield ground. `h_fn(x, z) -> float`, `c_fn(x, z, h) -> Color`.
static func terrain(size: Vector2, res: Vector2i, h_fn: Callable, c_fn: Callable, origin := Vector2.ZERO) -> Builder:
	var b := Builder.new()
	var ids := []
	for j in res.y + 1:
		var row := []
		for i in res.x + 1:
			var x := origin.x - size.x * 0.5 + size.x * i / res.x
			var z := origin.y - size.y * 0.5 + size.y * j / res.y
			var y: float = h_fn.call(x, z)
			row.append(b.v(Vector3(x, y, z), c_fn.call(x, z, y)))
		ids.append(row)
	for j in res.y:
		for i in res.x:
			b.quad(ids[j][i], ids[j + 1][i], ids[j + 1][i + 1], ids[j][i + 1])
	return b


static func disc(radius: float, seg: int, col: Color, y := 0.0) -> Builder:
	var b := Builder.new()
	var c := b.v(Vector3(0, y, 0), col)
	var ring := []
	for s in seg:
		var a := TAU * s / seg
		ring.append(b.v(Vector3(cos(a) * radius, y, sin(a) * radius), col))
	for s in seg:
		b.tri(c, ring[(s + 1) % seg], ring[s])
	return b


## Open surface of revolution with texture coordinates (u wraps `u_repeat`
## times around, v runs 0 at the top to 1 at the bottom). No caps.
static func lathe_uv(profile: PackedVector2Array, seg: int, u_repeat: float, col := Color.WHITE) -> Builder:
	var b := Builder.new()
	var y0 := profile[0].y
	var y1 := profile[profile.size() - 1].y
	var rings := []
	for i in profile.size():
		var r := profile[i].x
		var y := profile[i].y
		var ring := []
		for s in seg + 1:
			var a := TAU * s / seg
			ring.append(b.v(Vector3(cos(a) * r, y, sin(a) * r), col, Vector2(float(s) / seg * u_repeat, (y1 - y) / maxf(y1 - y0, 0.001))))
		rings.append(ring)
	for i in rings.size() - 1:
		for s in seg:
			b.quad(rings[i][s], rings[i + 1][s], rings[i + 1][s + 1], rings[i][s + 1])
	return b


# --------------------------------------------------------------------------
# Props of Vraja
# --------------------------------------------------------------------------

const C_TRUNK := Color(0.42, 0.29, 0.22)
const C_LEAF := Color(0.36, 0.55, 0.3)
const C_LEAF2 := Color(0.47, 0.63, 0.32)
const C_MUD := Color(0.78, 0.56, 0.4)
const C_LIME := Color(0.93, 0.88, 0.78)
const C_THATCH := Color(0.82, 0.66, 0.36)
const C_RED := Color(0.71, 0.27, 0.2)
const C_GOLD := Color(0.86, 0.66, 0.28)
const C_STONE := Color(0.66, 0.6, 0.55)
const C_CLAY := Color(0.72, 0.4, 0.26)


static func kadamba(seed: int, height := 4.2) -> Builder:
	var rng := RandomNumberGenerator.new()
	rng.seed = seed
	var b := Builder.new()
	var lean := Vector3(rng.randf_range(-0.4, 0.4), 0, rng.randf_range(-0.3, 0.3))
	b.append(limb(Vector3.ZERO, Vector3(0, height * 0.62, 0) + lean, 0.24, 0.14, C_TRUNK, 7, lean * 0.4))
	var top := Vector3(0, height * 0.62, 0) + lean
	for k in 3:
		var dir := Vector3(cos(k * 2.1 + seed), 0.9, sin(k * 2.1 + seed)).normalized()
		b.append(limb(top - Vector3(0, 0.5, 0), top + dir * 1.1, 0.1, 0.05, C_TRUNK, 5))
	var leaf := C_LEAF.lerp(C_LEAF2, rng.randf() * 0.6)
	for k in 5:
		var o := Vector3(rng.randf_range(-1.1, 1.1), rng.randf_range(0.2, 1.4), rng.randf_range(-0.9, 0.9))
		var r := rng.randf_range(0.9, 1.35)
		var lc := leaf.lerp(C_LEAF2, rng.randf() * 0.5)
		var cb := blob(Vector3(r, r * 0.8, r), 6, 10, lc, 0.22, seed * 13 + k)
		b.append(cb, Transform3D(Basis(), top + o))
	# kadamba blossoms: little golden balls
	for k in 10:
		var o := Vector3(rng.randf_range(-1.6, 1.6), rng.randf_range(0.0, 2.2), rng.randf_range(-1.2, 1.4))
		var fb := blob(Vector3.ONE * 0.11, 3, 6, Color(0.98, 0.78, 0.3), 0.1, k)
		b.append(fb, Transform3D(Basis(), top + o))
	return b


static func palm(seed: int, height := 6.0) -> Builder:
	var rng := RandomNumberGenerator.new()
	rng.seed = seed
	var b := Builder.new()
	var bend := Vector3(rng.randf_range(-0.8, 0.8), 0, rng.randf_range(-0.4, 0.4))
	var top := Vector3(0, height, 0) + bend
	b.append(limb(Vector3.ZERO, top, 0.2, 0.13, Color(0.5, 0.38, 0.3), 6, bend * 0.5))
	for k in 9:
		var a := TAU * k / 9 + rng.randf() * 0.3
		var d := Vector3(cos(a), 0, sin(a))
		var leaf := Builder.new()
		var c := Color(0.4, 0.56, 0.28).lerp(Color(0.55, 0.65, 0.3), rng.randf())
		var p0 := leaf.v(top, c)
		var mid := top + d * 1.2 + Vector3(0, 0.35, 0)
		var tip := top + d * 2.4 + Vector3(0, -0.5, 0)
		var w := d.cross(Vector3.UP) * 0.35
		var p1 := leaf.v(mid + w, c)
		var p2 := leaf.v(mid - w, c)
		var p3 := leaf.v(tip, c.darkened(0.1))
		leaf.tri(p0, p1, p3)
		leaf.tri(p0, p3, p2)
		leaf.tri(p0, p3, p1)
		leaf.tri(p0, p2, p3)
		b.append(leaf)
	# fruit
	for k in 4:
		var fb := blob(Vector3.ONE * 0.16, 3, 6, Color(0.3, 0.2, 0.15), 0.05, k)
		b.append(fb, Transform3D(Basis(), top + Vector3(cos(k * 1.7) * 0.25, -0.2, sin(k * 1.7) * 0.25)))
	return b


static func bush(seed: int, size := 0.8, col := C_LEAF) -> Builder:
	var rng := RandomNumberGenerator.new()
	rng.seed = seed
	var b := Builder.new()
	for k in 3:
		var r := size * rng.randf_range(0.6, 1.0)
		var o := Vector3(rng.randf_range(-size, size) * 0.6, r * 0.5, rng.randf_range(-size, size) * 0.4)
		b.append(blob(Vector3(r, r * 0.75, r), 5, 8, col.lerp(C_LEAF2, rng.randf() * 0.5), 0.25, seed + k), Transform3D(Basis(), o))
	if rng.randf() < 0.6:
		for k in 5:
			var o := Vector3(rng.randf_range(-size, size) * 0.8, rng.randf_range(0.3, size * 1.1), rng.randf_range(-size, size) * 0.5 + size * 0.3)
			var fc: Color = [Color(0.95, 0.5, 0.6), Color(0.98, 0.85, 0.4), Color(1, 1, 0.95)][k % 3]
			b.append(blob(Vector3.ONE * 0.08, 3, 5, fc, 0.05, k), Transform3D(Basis(), o))
	return b


static func rock(seed: int, size := 0.6, col := C_STONE) -> Builder:
	var b := blob(Vector3(size, size * 0.6, size * 0.8), 5, 7, col, 0.35, seed)
	b.flat = true
	return b


## Round mud hut with a lime-washed band and conical thatch roof.
static func hut(seed: int, radius := 1.6, wall_h := 1.5) -> Builder:
	var b := Builder.new()
	var band := C_LIME
	var wall := C_MUD.lerp(Color(0.85, 0.65, 0.48), float(seed % 3) / 3.0)
	b.append(lathe(PackedVector2Array([Vector2(radius + 0.08, 0), Vector2(radius, 0.15), Vector2(radius, wall_h * 0.55),
		Vector2(radius, wall_h * 0.62), Vector2(radius * 0.98, wall_h)]), 18,
		[wall.darkened(0.1), wall, wall, band, band]))
	# decorative red dado band
	b.append(lathe(PackedVector2Array([Vector2(radius + 0.02, 0.18), Vector2(radius + 0.02, 0.34)]), 18, [C_RED, C_RED]))
	b.append(lathe(PackedVector2Array([Vector2(radius * 1.35, wall_h - 0.15), Vector2(radius * 1.25, wall_h + 0.05),
		Vector2(radius * 0.7, wall_h + 0.9), Vector2(radius * 0.25, wall_h + 1.55), Vector2(0.0, wall_h + 1.85)]), 18,
		[C_THATCH.darkened(0.15), C_THATCH, C_THATCH, C_THATCH.lightened(0.08), C_THATCH], 0.06, seed))
	# doorway
	var door := box(Vector3(0.75, 1.15, 0.12), Color(0.24, 0.16, 0.14))
	b.append(door, Transform3D(Basis(), Vector3(0, 0.6, radius - 0.02)))
	var lintel := box(Vector3(0.95, 0.1, 0.16), C_RED)
	b.append(lintel, Transform3D(Basis(), Vector3(0, 1.22, radius)))
	return b


## Low wattle fence segment along +x.
static func fence(length: float, seed := 0) -> Builder:
	var b := Builder.new()
	var n := maxi(2, int(length / 0.55))
	var rng := RandomNumberGenerator.new()
	rng.seed = seed
	for i in n + 1:
		var x := -length * 0.5 + length * i / n
		var h := 0.8 + rng.randf() * 0.15
		b.append(limb(Vector3(x, 0, 0), Vector3(x + rng.randf_range(-0.04, 0.04), h, 0), 0.05, 0.04, C_TRUNK.lightened(0.1), 5))
	for y in [0.35, 0.65]:
		b.append(limb(Vector3(-length * 0.5, y, 0.02), Vector3(length * 0.5, y + 0.02, 0.02), 0.03, 0.03, C_TRUNK.lightened(0.2), 4))
	return b


static func pot(size := 0.35, col := C_CLAY, band := C_LIME) -> Builder:
	return lathe(PackedVector2Array([Vector2(0, 0), Vector2(size * 0.45, 0.02), Vector2(size * 0.85, size * 0.45),
		Vector2(size * 0.8, size * 0.75), Vector2(size * 0.45, size * 0.98), Vector2(size * 0.5, size * 1.1), Vector2(size * 0.4, size * 1.1)]),
		12, [col.darkened(0.2), col, col, band, col, col.lightened(0.1), Color(0.95, 0.93, 0.85)])


static func churn() -> Builder:
	var b := pot(0.55, C_CLAY.darkened(0.05), C_GOLD)
	b.append(limb(Vector3(0, 0.3, 0), Vector3(0.05, 1.7, 0), 0.035, 0.03, C_TRUNK, 5))
	b.append(limb(Vector3(-0.3, 1.2, 0), Vector3(0.3, 1.2, 0), 0.02, 0.02, Color(0.85, 0.75, 0.55), 4))
	return b


static func tulasi_planter() -> Builder:
	var b := lathe(PackedVector2Array([Vector2(0.45, 0), Vector2(0.45, 0.7), Vector2(0.55, 0.75), Vector2(0.55, 0.85), Vector2(0.0, 0.85)]), 4,
		[C_LIME, C_LIME, C_RED, C_RED, C_MUD])
	b.flat = true
	b.append(bush(7, 0.35, Color(0.3, 0.5, 0.28)), Transform3D(Basis(), Vector3(0, 0.8, 0)))
	return b


static func lamp_post() -> Builder:
	var b := lathe(PackedVector2Array([Vector2(0.18, 0), Vector2(0.1, 0.1), Vector2(0.06, 1.1), Vector2(0.18, 1.15), Vector2(0.0, 1.2)]), 8,
		[C_GOLD.darkened(0.3), C_GOLD, C_GOLD, C_GOLD.lightened(0.1), C_GOLD])
	return b


static func cart() -> Builder:
	var b := box(Vector3(1.6, 0.12, 0.9), Color(0.55, 0.38, 0.25))
	b.flat = true
	var tr := Transform3D(Basis(Vector3.RIGHT, PI * 0.5), Vector3.ZERO)
	for x in [-0.55, 0.55]:
		for z in [-0.5, 0.5]:
			var w := lathe(PackedVector2Array([Vector2(0.0, -0.04), Vector2(0.38, -0.04), Vector2(0.38, 0.04), Vector2(0.0, 0.04)]), 10,
				[C_TRUNK, C_TRUNK, C_TRUNK, C_TRUNK])
			b.append(w, Transform3D(Basis(Vector3.RIGHT, PI * 0.5), Vector3(x, -0.12, z)))
	b.append(limb(Vector3(0.8, 0, 0), Vector3(1.9, -0.1, 0), 0.04, 0.03, C_TRUNK, 5))
	return b


## Govardhana: a broad, rocky, tree-covered hill.
static func hill(seed: int, radius := 10.0, height := 6.0) -> Builder:
	var col_fn := func(pos: Vector3, n: Vector3) -> Color:
		var t := clampf(pos.y / height, 0.0, 1.0)
		var rocky := Color(0.66, 0.56, 0.48)
		var green := Color(0.46, 0.64, 0.34)
		var g := smoothstep(-0.2, 0.5, n.y + 0.35 * sin(pos.x * 0.9 + pos.z * 0.7))
		return rocky.lerp(green, g)
	var b := blob(Vector3(radius, height, radius * 0.7), 10, 22, Color.WHITE, 0.25, seed, col_fn)
	return b


static func lotus(col := Color(0.97, 0.62, 0.7)) -> Builder:
	var b := disc(0.45, 10, Color(0.3, 0.5, 0.32), 0.0)
	for k in 6:
		var a := TAU * k / 6
		var petal := blob(Vector3(0.09, 0.16, 0.05), 3, 6, col, 0.02, k)
		b.append(petal, Transform3D(Basis(Vector3.UP, -a) * Basis(Vector3.RIGHT, -0.5), Vector3(cos(a) * 0.08, 0.15, sin(a) * 0.08)))
	b.append(blob(Vector3.ONE * 0.06, 3, 6, Color(0.98, 0.85, 0.35), 0.0, 3), Transform3D(Basis(), Vector3(0, 0.18, 0)))
	return b


## Stepped stone building block for Mathura / Dvaraka palaces.
static func palace(width: float, depth: float, floors: int, seed: int, stone := Color(0.93, 0.86, 0.76), accent := C_RED) -> Builder:
	var b := Builder.new()
	var y := 0.0
	var w := width
	var d := depth
	for f in floors:
		var h := 2.2 if f == 0 else 1.6
		var blk := box(Vector3(w, h, d), stone.darkened(0.04 * f), stone.lightened(0.05))
		b.append(blk, Transform3D(Basis(), Vector3(0, y + h * 0.5, 0)))
		var cornice := box(Vector3(w + 0.3, 0.18, d + 0.3), accent)
		b.append(cornice, Transform3D(Basis(), Vector3(0, y + h, 0)))
		# arched openings (dark insets)
		var n := maxi(1, int(w / 1.4))
		for i in n:
			var x := -w * 0.5 + w * (i + 0.5) / n
			var op := box(Vector3(0.55, h * 0.55, 0.1), Color(0.3, 0.2, 0.2))
			b.append(op, Transform3D(Basis(), Vector3(x, y + h * 0.42, d * 0.5 + 0.02)))
		y += h + 0.18
		w *= 0.78
		d *= 0.78
	# domes (chhatris)
	var dome := lathe(PackedVector2Array([Vector2(w * 0.4, 0), Vector2(w * 0.42, 0.3), Vector2(w * 0.32, 0.8), Vector2(0.12, 1.15), Vector2(0.0, 1.5)]), 12,
		[stone, stone, stone.lightened(0.05), C_GOLD, C_GOLD])
	b.append(dome, Transform3D(Basis(), Vector3(0, y, 0)))
	for sx in [-1, 1]:
		var cd := lathe(PackedVector2Array([Vector2(0.4, 0), Vector2(0.42, 0.2), Vector2(0.3, 0.5), Vector2(0.0, 0.85)]), 10,
			[stone, stone, C_GOLD, C_GOLD])
		b.append(cd, Transform3D(Basis(), Vector3(sx * w * 0.55, y, d * 0.3)))
	return b


static func tent(col := Color(0.92, 0.85, 0.7), stripe := C_RED) -> Builder:
	var b := lathe(PackedVector2Array([Vector2(1.6, 0), Vector2(1.6, 1.2), Vector2(1.7, 1.25), Vector2(0.0, 2.6)]), 10,
		[col, col, stripe, col.lightened(0.05)])
	b.flat = true
	return b


static func pillar(h := 3.0, col := Color(0.93, 0.86, 0.76)) -> Builder:
	return lathe(PackedVector2Array([Vector2(0.35, 0), Vector2(0.35, 0.25), Vector2(0.22, 0.3), Vector2(0.2, h - 0.3), Vector2(0.32, h - 0.15), Vector2(0.32, h)]), 10,
		[col.darkened(0.1), col, col, col, C_GOLD, C_GOLD])


static func grass_tuft(seed: int, col := Color(0.45, 0.62, 0.3)) -> Builder:
	var rng := RandomNumberGenerator.new()
	rng.seed = seed
	var b := Builder.new()
	for k in 5:
		var a := rng.randf() * TAU
		var base := Vector3(cos(a), 0, sin(a)) * rng.randf_range(0.0, 0.12)
		var tip := base + Vector3(cos(a) * 0.12, rng.randf_range(0.25, 0.45), sin(a) * 0.12)
		var side := Vector3(-sin(a), 0, cos(a)) * 0.035
		var c := col.lerp(Color(0.62, 0.7, 0.35), rng.randf() * 0.5)
		var i0 := b.v(base + side, c.darkened(0.15))
		var i1 := b.v(base - side, c.darkened(0.15))
		var i2 := b.v(tip, c.lightened(0.1))
		b.tri(i0, i1, i2)
		b.tri(i0, i2, i1)
	return b
