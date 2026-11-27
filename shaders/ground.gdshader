// Painted ground: blends grass / path / sand illustration textures by vertex
// colour weights (R = path, G = sand, B = dry grass), with cel lighting,
// hatching in shade and haze.
shader_type spatial;
render_mode unshaded, cull_back, depth_draw_opaque;

global uniform vec3 sun_dir;
global uniform vec4 haze_color;
global uniform float haze_near;
global uniform float haze_far;
global uniform vec4 ink_color;
global uniform vec4 world_light;

uniform sampler2D tex_grass : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D tex_path : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D tex_sand : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D tex_dry : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform float grass_scale = 0.25;
uniform float path_scale = 0.3;
uniform float sand_scale = 0.25;
uniform vec4 tint : source_color = vec4(1.0);
uniform vec4 shade_tint : source_color = vec4(0.7, 0.66, 0.82, 1.0);

varying vec3 v_wpos;
varying vec3 v_wnormal;

void vertex() {
	v_wpos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	v_wnormal = normalize((MODEL_MATRIX * vec4(NORMAL, 0.0)).xyz);
}

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
	vec2 i = floor(p); vec2 f = fract(p);
	vec2 u = f * f * (3.0 - 2.0 * f);
	return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}

void fragment() {
	vec2 p = v_wpos.xz;
	vec3 g = texture(tex_grass, p * grass_scale).rgb;
	vec3 d = texture(tex_dry, p * grass_scale * 0.9 + 0.37).rgb;
	vec3 pa = texture(tex_path, p * path_scale).rgb;
	vec3 s = texture(tex_sand, p * sand_scale).rgb;
	// break up the blend edges with noise so borders look hand-painted
	float n = noise(p * 1.7) * 0.35 - 0.17;
	float wp = smoothstep(0.35, 0.65, COLOR.r + n);
	float ws = smoothstep(0.35, 0.65, COLOR.g + n);
	float wd = smoothstep(0.3, 0.7, COLOR.b + n * 0.5);
	vec3 base = mix(g, d, wd);
	base = mix(base, pa, wp);
	base = mix(base, s, ws);
	base *= tint.rgb;
	vec3 nn = normalize(v_wnormal);
	float ndl = dot(nn, normalize(sun_dir));
	float lit = smoothstep(-0.05, 0.1, ndl);
	vec3 col = mix(base * shade_tint.rgb, base, lit) * world_light.rgb;
	float dist = length(v_wpos - CAMERA_POSITION_WORLD);
	ALBEDO = mix(col, haze_color.rgb, smoothstep(haze_near, haze_far, dist) * 0.9);
}
