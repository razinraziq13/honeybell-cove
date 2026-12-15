shader_type spatial;
render_mode blend_mix, depth_draw_opaque, cull_back;

uniform vec4 shallow_color : source_color = vec4(0.24, 0.72, 0.78, 0.88);
uniform vec4 deep_color : source_color = vec4(0.08, 0.36, 0.52, 0.94);
uniform float wave_speed = 1.4;
uniform float wave_height = 0.06;

void vertex() {
	float w1 = sin(VERTEX.x * 1.4 + TIME * wave_speed) * cos(VERTEX.z * 1.2 + TIME * 0.9);
	float w2 = sin((VERTEX.x + VERTEX.z) * 2.1 - TIME * (wave_speed * 1.3)) * 0.5;
	VERTEX.y += (w1 + w2) * wave_height;
}

void fragment() {
	float ripple = sin(UV.x * 38.0 + TIME * 1.8) * cos(UV.y * 38.0 - TIME * 1.3);
	float mix_val = clamp(0.5 + ripple * 0.25, 0.0, 1.0);
	vec3 col = mix(deep_color.rgb, shallow_color.rgb, mix_val);
	if (ripple > 0.78) {
		col = mix(col, vec3(0.88, 0.98, 1.0), 0.35);
	}
	ALBEDO = col;
	ALPHA = mix(deep_color.a, shallow_color.a, mix_val);
	ROUGHNESS = 0.14;
	METALLIC = 0.08;
	SPECULAR = 0.65;
}
