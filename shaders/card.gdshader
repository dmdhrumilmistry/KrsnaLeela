// Illustrated cut-out card standing in the diorama (trees, bushes, props,
// clouds, far hills). The top sways in the wind; distance fades it into haze.
shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_opaque;

global uniform vec4 haze_color;
global uniform float haze_near;
global uniform float haze_far;
global uniform vec4 world_light;

uniform sampler2D tex : source_color, filter_linear_mipmap_anisotropic, repeat_disable;
uniform float sway = 0.0;
uniform vec4 tint : source_color = vec4(1.0);
uniform float haze_amount = 1.0;
uniform float alpha_cut = 0.5;

varying vec3 v_wpos;

void vertex() {
	vec3 wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	float top = clamp(1.0 - UV.y, 0.0, 1.0);
	float w = sin(TIME * 1.1 + wp.x * 0.3 + wp.z * 0.2) * 0.6 + sin(TIME * 2.3 + wp.x * 0.9) * 0.25;
	VERTEX.x += w * sway * top * top * 0.18;
	v_wpos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
}

void fragment() {
	vec4 c = texture(tex, UV);
	if (c.a < alpha_cut) { discard; }
	// gentle grounding at the base and soft sunlit warmth near the crown
	float h = clamp(1.0 - UV.y, 0.0, 1.0);
	float shade = mix(0.88, 1.06, smoothstep(0.0, 0.75, h));
	vec3 col = c.rgb * tint.rgb * COLOR.rgb * shade * world_light.rgb;
	float d = length(v_wpos - CAMERA_POSITION_WORLD);
	col = mix(col, haze_color.rgb, smoothstep(haze_near, haze_far, d) * 0.9 * haze_amount);
	ALBEDO = col;
}
