// Full-screen illustration grade: duotone wash toward the scene's mood palette,
// paper grain and a soft vignette. Mood colours are animated by the Stage.
shader_type canvas_item;

uniform sampler2D screen_tex : hint_screen_texture, filter_linear_mipmap;
uniform vec4 tone_dark : source_color = vec4(0.25, 0.16, 0.16, 1.0);
uniform vec4 tone_light : source_color = vec4(1.0, 0.93, 0.84, 1.0);
uniform float wash = 0.28;
uniform float vignette = 0.35;
uniform float grain = 0.05;
uniform float saturation = 0.95;
uniform float dim = 0.0;      // darken + blur-ish when dialogue busts are up
uniform float vision = 0.0;   // sepia "remembered story" look for told chapters
uniform vec4 flash : source_color = vec4(1.0, 1.0, 1.0, 0.0);

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

void fragment() {
	vec2 uv = SCREEN_UV;
	vec3 c = texture(screen_tex, uv).rgb;
	if (dim > 0.0) {
		vec3 b = textureLod(screen_tex, uv, 2.5).rgb;
		c = mix(c, b, dim);
	}
	float l = dot(c, vec3(0.299, 0.587, 0.114));
	c = mix(vec3(l), c, saturation);
	vec3 duo = mix(tone_dark.rgb, tone_light.rgb, smoothstep(0.02, 0.98, l));
	c = mix(c, duo * (0.6 + 0.4 * c / max(l, 0.05)), wash);
	vec3 sepia = mix(vec3(0.24, 0.15, 0.12), vec3(0.98, 0.88, 0.72), l);
	c = mix(c, sepia, vision * 0.75);
	c *= 1.0 - dim * 0.35;
	vec2 q = uv - 0.5;
	c *= 1.0 - vignette * smoothstep(0.25, 0.85, length(q * vec2(1.0, 0.8)));
	float g = hash(floor(FRAGCOORD.xy / 2.0) + floor(TIME * 8.0)) - 0.5;
	c += g * grain;
	c = mix(c, flash.rgb, flash.a);
	COLOR = vec4(c, 1.0);
}
