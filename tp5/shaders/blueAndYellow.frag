#ifdef GL_ES
precision highp float;
#endif

varying vec4 coords; // Receives the transformed vertex position from the vertex shader


void main() {
	vec4 color = vec4(0.6 , 0.6 , 0.9 , 1.0);

	if (coords.y > 0.5)
		color=vec4(0.9, 0.9, 0.19, 1.0);
	
	gl_FragColor = color;
}	