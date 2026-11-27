// Illustrated cut-out part drawn on a camera-facing plane.
shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_opaque;

global uniform vec4 haze_color;
global uniform float haze_near;
global uniform float haze_far;

uniform sampler2D tex : source_color, filter_linear_mipmap, repeat_disable;
uniform vec4 tint : source_color = vec4(1.0);
uniform vec4 flash : source_color = vec4(1.0, 1.0, 1.0, 0.0);
uniform float alpha = 1.0;

varying vec3 v_wpos;

void vertex() {
	v_wpos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
}

void fragment() {
	vec4 c = texture(tex, UV);
	if (c.a * alpha < 0.5) { discard; }
	vec3 col = c.rgb * tint.rgb;
	col = mix(col, flash.rgb, flash.a);
	float d = length(v_wpos - CAMERA_POSITION_WORLD);
	col = mix(col, haze_color.rgb, smoothstep(haze_near, haze_far, d) * 0.9);
	ALBEDO = col;
}
