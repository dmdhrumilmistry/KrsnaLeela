// Painted sky: gradient, soft sun/moon disc and banded clouds.
shader_type sky;

uniform vec4 zenith : source_color = vec4(0.55, 0.72, 0.8, 1.0);
uniform vec4 horizon : source_color = vec4(0.97, 0.86, 0.72, 1.0);
uniform vec4 ground : source_color = vec4(0.8, 0.7, 0.6, 1.0);
uniform vec4 cloud_color : source_color = vec4(1.0, 0.96, 0.9, 1.0);
uniform vec4 cloud_shade : source_color = vec4(0.85, 0.75, 0.75, 1.0);
uniform vec4 disc_color : source_color = vec4(1.0, 0.95, 0.8, 1.0);
uniform vec3 disc_dir = vec3(-0.4, 0.35, -0.8);
uniform float disc_size = 0.03;
uniform float cloudiness = 0.45;
uniform float stars = 0.0;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
	vec2 i = floor(p); vec2 f = fract(p);
	vec2 u = f * f * (3.0 - 2.0 * f);
	return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) { float a = 0.5; float s = 0.0; for (int i = 0; i < 4; i++) { s += a * noise(p); p *= 2.1; a *= 0.5; } return s; }

void sky() {
	vec3 d = EYEDIR;
	float h = d.y;
	vec3 col = mix(horizon.rgb, zenith.rgb, smoothstep(0.0, 0.6, h));
	col = mix(col, ground.rgb, smoothstep(0.0, -0.15, h));
	float sd = dot(normalize(d), normalize(disc_dir));
	col = mix(col, disc_color.rgb, smoothstep(1.0 - disc_size, 1.0 - disc_size * 0.8, sd));
	col += disc_color.rgb * 0.18 * smoothstep(0.9, 1.0, sd);
	if (h > 0.0) {
		vec2 uv = d.xz / (h + 0.25) * 1.4 + vec2(TIME * 0.006, 0.0);
		float c = fbm(uv * 1.3);
		float m = smoothstep(1.0 - cloudiness, 1.05 - cloudiness, c);
		float sh = smoothstep(1.0 - cloudiness + 0.06, 1.12 - cloudiness, fbm(uv * 1.3 + vec2(0.05, 0.04)));
		vec3 cc = mix(cloud_shade.rgb, cloud_color.rgb, sh);
		col = mix(col, cc, m * smoothstep(0.0, 0.15, h));
		float st = step(0.997, hash(floor(d.xz / (h + 0.3) * 160.0))) * stars * smoothstep(0.1, 0.4, h);
		col += st;
	}
	COLOR = col;
}
