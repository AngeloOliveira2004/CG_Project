#ifdef GL_ES
precision highp float;
#endif

varying vec4 coords;

void main() {
    vec4 color = vec4(1.0, 0.5, 0.0, 1.0); // cor de base (laranja)

    if (coords.y > 0.5)
        color = vec4(1.0, 1.0, 0.0, 1.0); // parte superior mais amarela

    gl_FragColor = color;
}
