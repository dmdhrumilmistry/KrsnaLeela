// Illustrated toon shading: flat fill, one cel-shade band with a cool hue shift,
// screen-space ink hatching in deep shadow, atmospheric haze toward the paper colour.
shader_type spatial;
render_mode unshaded, cull_back, depth_draw_opaque;

global uniform vec3 sun_dir;
global uniform vec4 haze_color;
global uniform float haze_near;
global uniform float haze_far;
global uniform vec4 ink_color;
global uniform vec4 world_light;

uniform vec4 albedo : source_color = vec4(1.0);
uniform vec4 shade_tint : source_color = vec4(0.66, 0.6, 0.8, 1.0);
uniform bool use_vertex_color = true;
uniform bool vcol_is_linear = false;
uniform float hatch_strength = 0.35;
uniform float sway = 0.0;           // foliage wind, scaled by local height
uniform float highlight = 0.12;
uniform float rim_strength = 0.22;
uniform float emission = 0.0;       // 1 = ignore lighting (lamps, divine glow)
uniform float haze_amount = 1.0;
uniform sampler2D tex : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform bool use_tex = false;
uniform float tex_scale = 0.25;      // tiles per metre
uniform bool tex_cylinder = false;    // wrap around a vertical axis (huts, pots)
uniform bool use_uv = false;          // sample with the mesh UVs

varying vec3 v_wnormal;
varying vec3 v_wpos;

// MeshGen vertex colours are authored in sRGB; Blender glTF COLOR_0 is linear.
// Compatibility shades in sRGB; Forward+/Mobile (Metal, Vulkan, D3D12) shade in linear.
vec3 vertex_rgb(vec3 c) {
#if CURRENT_RENDERER == RENDERER_COMPATIBILITY
	if (vcol_is_linear) {
		return mix(1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055, c * 12.92, lessThan(c, vec3(0.0031308)));
	}
	return c;
#else
	if (vcol_is_linear) {
		return c;
	}
	return mix(pow((c + vec3(0.055)) / 1.055, vec3(2.4)), c / 12.92, lessThan(c, vec3(0.04045)));
#endif
}

void vertex() {
	if (sway > 0.0) {
		vec3 wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
		float h = max(VERTEX.y, 0.0);
		float w = sin(TIME * 1.3 + wp.x * 0.35 + wp.z * 0.21) + 0.5 * sin(TIME * 2.7 + wp.z * 0.8);
		VERTEX.x += w * sway * h * 0.05;
		VERTEX.z += w * sway * h * 0.025;
	}
	v_wnormal = normalize((MODEL_MATRIX * vec4(NORMAL, 0.0)).xyz);
	v_wpos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
}

void fragment() {
	vec3 base = albedo.rgb;
	if (use_vertex_color) { base *= vertex_rgb(COLOR.rgb); }
	vec3 n = normalize(v_wnormal);
	if (use_tex) {
		vec3 t;
		if (use_uv) {
			t = texture(tex, UV).rgb;
		} else if (tex_cylinder) {
			vec3 lp = v_wpos - NODE_POSITION_WORLD;
			t = texture(tex, vec2(atan(lp.z, lp.x) * length(lp.xz), -lp.y) * tex_scale).rgb;
		} else {
			vec3 bw = pow(abs(n), vec3(4.0));
			bw /= (bw.x + bw.y + bw.z);
			vec3 tx = texture(tex, v_wpos.zy * tex_scale).rgb;
			vec3 ty = texture(tex, v_wpos.xz * tex_scale).rgb;
			vec3 tz = texture(tex, v_wpos.xy * tex_scale).rgb;
			t = tx * bw.x + ty * bw.y + tz * bw.z;
		}
		base *= t * 1.15;
	}
	vec3 ldir = normalize(sun_dir);
	float ndl = dot(n, ldir);
	float lit = smoothstep(-0.02, 0.06, ndl);
	vec3 shaded = base * shade_tint.rgb;
	vec3 col = mix(shaded, base, lit);
	col += base * highlight * smoothstep(0.78, 0.84, ndl);
	// subtle warm rim highlight facing camera edges for diorama depth
	vec3 vdir = normalize(CAMERA_POSITION_WORLD - v_wpos);
	float ndv = clamp(dot(n, vdir), 0.0, 1.0);
	float rim = smoothstep(0.58, 0.72, 1.0 - ndv) * smoothstep(-0.25, 0.45, ndl + 0.25);
	col += mix(vec3(1.0, 0.9, 0.72), haze_color.rgb, 0.35) * rim * rim_strength * (1.0 - emission);
	// hand-drawn hatching in the deepest shadow
	float px = VIEWPORT_SIZE.y / 720.0;
	vec2 sc = FRAGCOORD.xy / max(px, 0.5);
	float line = 1.0 - smoothstep(0.35, 1.1, abs(mod(sc.x + sc.y, 7.0) - 3.5));
	float deep = 1.0 - smoothstep(-0.55, -0.25, ndl);
	col = mix(col, col * ink_color.rgb * 2.2, line * deep * hatch_strength);
	col = mix(col * world_light.rgb, base, emission);
	float d = length(v_wpos - CAMERA_POSITION_WORLD);
	float haze = smoothstep(haze_near, haze_far, d) * 0.9 * haze_amount;
	ALBEDO = mix(col, haze_color.rgb, haze);
}
