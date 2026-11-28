// Full-screen illustration grade: duotone wash toward the scene's mood palette,
// paper grain and a soft vignette. Mood colours are animated by the Stage.
shader_type canvas_item;

uniform sampler2D screen_tex : hint_screen_texture, filter_linear;
uniform vec4 tone_dark : source_color = vec4(0.25, 0.16, 0.16, 1.0);
uniform vec4 tone_light : source_color = vec4(1.0, 0.93, 0.84, 1.0);
uniform float wash = 0.28;
uniform float vignette = 0.35;
uniform float grain = 0.05;
uniform float saturation = 0.95;
uniform float dim = 0.0;      // darken + blur-ish when dialogue busts are up
uniform float vision = 0.0;   // sepia "remembered story" look for told chapters
uniform vec4 flash : source_color = vec4(1.0, 1.0, 1.0, 0.0);

// Grain hash without sin(): stays stable on low-precision mobile GPUs, and the
// inputs are kept small (mod) so they never lose precision over time.
float hash(vec2 p) {
	vec3 p3 = fract(vec3(p.xyx) * 0.1031);
	p3 += dot(p3, p3.yzx + 33.33);
	return fract((p3.x + p3.y) * p3.z);
}

void fragment() {
	vec2 uv = SCREEN_UV;
	vec3 c = texture(screen_tex, uv).rgb;
	if (dim > 0.0) {
		// Soft blur from a few taps (no mipmaps needed)
		vec2 px = 3.0 / vec2(textureSize(screen_tex, 0));
		vec3 b = (texture(screen_tex, uv + vec2(px.x, px.y)).rgb + texture(screen_tex, uv + vec2(-px.x, px.y)).rgb
			+ texture(screen_tex, uv + vec2(px.x, -px.y)).rgb + texture(screen_tex, uv - px).rgb) * 0.25;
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
	float g = hash(mod(floor(FRAGCOORD.xy / 2.0), 512.0) + mod(floor(TIME * 8.0), 64.0) * 7.0) - 0.5;
	c += g * grain;
	c = mix(c, flash.rgb, flash.a);
	COLOR = vec4(c, 1.0);
}
