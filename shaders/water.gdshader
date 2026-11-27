// Stylised river: banded depth colour, drifting ink ripple strokes, soft shore foam.
shader_type spatial;
render_mode unshaded, cull_back, depth_draw_opaque;

global uniform vec4 haze_color;
global uniform float haze_near;
global uniform float haze_far;
global uniform vec4 ink_color;
global uniform vec4 world_light;

uniform vec4 deep : source_color = vec4(0.18, 0.36, 0.45, 1.0);
uniform vec4 shallow : source_color = vec4(0.42, 0.62, 0.62, 1.0);
uniform vec4 sparkle : source_color = vec4(0.95, 0.92, 0.8, 1.0);
uniform float flow = 0.25;
uniform vec2 flow_dir = vec2(1.0, 0.15);
uniform float darkness = 0.0;  // 1 = poisoned (Kaliya)

varying vec3 v_wpos;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
	vec2 i = floor(p); vec2 f = fract(p);
	vec2 u = f * f * (3.0 - 2.0 * f);
	return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}

void vertex() {
	v_wpos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	VERTEX.y += sin(TIME * 0.9 + v_wpos.x * 0.6) * 0.02;
}

void fragment() {
	vec2 p = v_wpos.xz;
	vec2 f = normalize(flow_dir) * TIME * flow;
	float n = noise(p * 0.35 + f) * 0.6 + noise(p * 1.1 - f * 1.7) * 0.4;
	vec3 col = mix(deep.rgb, shallow.rgb, step(0.55, n));
	// ripple strokes
	float r = noise(vec2(p.x * 0.9 + f.x * 2.0, p.y * 3.5 + f.y));
	float stroke = smoothstep(0.78, 0.8, r) * (1.0 - smoothstep(0.84, 0.86, r));
	col = mix(col, mix(ink_color.rgb, deep.rgb, 0.45), stroke * 0.8);
	float sp = smoothstep(0.86, 0.9, noise(p * 2.3 + f * 3.0 + vec2(TIME * 0.1)));
	col = mix(col, sparkle.rgb, sp * 0.7 * (1.0 - darkness));
	col = mix(col, vec3(0.08, 0.1, 0.12) + col * 0.25, darkness);
	col *= mix(world_light.rgb, vec3(1.0), 0.2);
	float d = length(v_wpos - CAMERA_POSITION_WORLD);
	ALBEDO = mix(col, haze_color.rgb, smoothstep(haze_near, haze_far, d) * 0.9);
}
