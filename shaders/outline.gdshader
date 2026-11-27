// Inverted-hull ink outline. Width grows gently with distance so far lines stay
// visible, and the ink fades into the haze like a painted background.
shader_type spatial;
render_mode unshaded, cull_front, depth_draw_opaque;

global uniform vec4 ink_color;
global uniform vec4 haze_color;
global uniform float haze_near;
global uniform float haze_far;

uniform float width = 0.025;
uniform float sway = 0.0;

varying vec3 v_wpos;

void vertex() {
	if (sway > 0.0) {
		vec3 wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
		float h = max(VERTEX.y, 0.0);
		float w = sin(TIME * 1.3 + wp.x * 0.35 + wp.z * 0.21) + 0.5 * sin(TIME * 2.7 + wp.z * 0.8);
		VERTEX.x += w * sway * h * 0.05;
		VERTEX.z += w * sway * h * 0.025;
	}
	float dist = -(MODELVIEW_MATRIX * vec4(VERTEX, 1.0)).z;
	float s = length((MODEL_MATRIX * vec4(1.0, 0.0, 0.0, 0.0)).xyz);
	VERTEX += normalize(NORMAL) * width * clamp(dist / 12.0, 0.6, 3.5) / max(s, 0.001);
	v_wpos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
}

void fragment() {
	float d = length(v_wpos - CAMERA_POSITION_WORLD);
	float haze = smoothstep(haze_near, haze_far, d) * 0.9;
	ALBEDO = mix(ink_color.rgb, haze_color.rgb, haze);
}
