document.addEventListener('DOMContentLoaded', () => {

    // --- SECCIÓN 1: APRENDE ---

    // Dibuja las figuras para los criterios de semejanza
    function drawCriteriaFigures() {
        // Criterio AA
        const ctxAA = document.getElementById('canvas-aa').getContext('2d');
        drawTwoTriangles(ctxAA, {
            t1: [{x:20,y:120},{x:100,y:120},{x:60,y:30}],
            t2: [{x:140,y:110},{x:220,y:110},{x:180,y:40}],
            markings: { angles: [{vertexIndex: 0, arcRadius: 15, numArcs: 1}, {vertexIndex: 1, arcRadius: 18, numArcs: 2}] }
        });

        // Criterio LAL
        const ctxLAL = document.getElementById('canvas-lal').getContext('2d');
        drawTwoTriangles(ctxLAL, {
            t1: [{x:20,y:120},{x:100,y:120},{x:40,y:50}],
            t2: [{x:140,y:110},{x:230,y:110},{x:160,y:30}],
            markings: { 
                angles: [{vertexIndex: 0, arcRadius: 15, numArcs: 1}], 
                sides: [{sideIndex: 0, numLines: 1}, {sideIndex: 2, numLines: 2}] 
            }
        });

        // Criterio LLL
        const ctxLLL = document.getElementById('canvas-lll').getContext('2d');
        drawTwoTriangles(ctxLLL, {
            t1: [{x:20,y:120},{x:100,y:120},{x:60,y:30}],
            t2: [{x:140,y:110},{x:220,y:110},{x:180,y:40}],
            markings: { 
                sides: [{sideIndex: 0, numLines: 1}, {sideIndex: 1, numLines: 2}, {sideIndex: 2, numLines: 3}] 
            }
        });
    }

    // --- FUNCIÓN MEJORADA PARA DIBUJAR DOS TRIÁNGULOS Y SUS MARCAS ---
    function drawTwoTriangles(ctx, config) {
        ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height); // Limpiar por si acaso

        const drawSingleTriangle = (points, strokeColor) => {
            ctx.beginPath();
            ctx.moveTo(points[0].x, points[0].y);
            ctx.lineTo(points[1].x, points[1].y);
            ctx.lineTo(points[2].x, points[2].y);
            ctx.closePath();
            ctx.strokeStyle = strokeColor;
            ctx.lineWidth = 2;
            ctx.stroke();
        };

        drawSingleTriangle(config.t1, '#0077c2'); // Triángulo 1 (azul)
        drawSingleTriangle(config.t2, '#28a745'); // Triángulo 2 (verde)

        ctx.lineWidth = 2; // Restaurar ancho de línea para marcas

        // Marcas de ángulos (ARCOS)
        if (config.markings.angles) {
            config.markings.angles.forEach(mark => {
                const { vertexIndex, arcRadius, numArcs } = mark;
                
                // Función auxiliar para dibujar un arco en un vértice
                const drawAngleArc = (points, vIndex, arcColor, offsetAngle = 0) => {
                    const p = points[vIndex];
                    const pPrev = points[(vIndex + 2) % 3]; // Vértice anterior
                    const pNext = points[(vIndex + 1) % 3]; // Vértice siguiente

                    let angle1 = Math.atan2(pPrev.y - p.y, pPrev.x - p.x);
                    let angle2 = Math.atan2(pNext.y - p.y, pNext.x - p.x);

                    // Asegurarse de que el arco se dibuje en sentido horario para ángulos interiores
                    if (angle2 < angle1) angle2 += Math.PI * 2;
                    if (angle2 - angle1 > Math.PI) {
                        [angle1, angle2] = [angle2, angle1];
                        angle2 += Math.PI * 2;
                    }
                    
                    ctx.strokeStyle = arcColor;
                    for (let i = 0; i < numArcs; i++) {
                        ctx.beginPath();
                        // Ajustar el radio y el ángulo para múltiples arcos
                        ctx.arc(p.x, p.y, arcRadius + i * 5, angle1 + offsetAngle, angle2 - offsetAngle);
                        ctx.stroke();
                    }
                };
                
                // Dibujar arco en Triángulo 1 (azul)
                drawAngleArc(config.t1, vertexIndex, '#0077c2'); 
                // Dibujar arco en Triángulo 2 (verde)
                drawAngleArc(config.t2, vertexIndex, '#28a745');
            });
        }

        // Marcas de lados (pequeñas líneas transversales)
        if (config.markings.sides) {
            ctx.strokeStyle = '#333'; // Color neutro para las marcas de lados
            config.markings.sides.forEach(mark => {
                const { sideIndex, numLines } = mark;

                const drawSideMark = (points, sIndex, markColor) => {
                    const p1 = points[sIndex];
                    const p2 = points[(sIndex + 1) % 3];
                    const midX = (p1.x + p2.x) / 2;
                    const midY = (p1.y + p2.y) / 2;

                    const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x) + Math.PI / 2; // Perpendicular al lado
                    const lineLength = 5;
                    const spacing = 4; // Espacio entre líneas si hay varias

                    ctx.strokeStyle = markColor;
                    ctx.lineWidth = 2;

                    for (let i = 0; i < numLines; i++) {
                        const offset = (i - (numLines - 1) / 2) * spacing;
                        ctx.beginPath();
                        ctx.moveTo(midX + Math.cos(angle) * (lineLength + offset), midY + Math.sin(angle) * (lineLength + offset));
                        ctx.lineTo(midX - Math.cos(angle) * (lineLength - offset), midY - Math.sin(angle) * (lineLength - offset));
                        ctx.stroke();
                    }
                };

                // Dibujar marcas en Triángulo 1 (azul)
                drawSideMark(config.t1, sideIndex, '#0077c2');
                // Dibujar marcas en Triángulo 2 (verde)
                drawSideMark(config.t2, sideIndex, '#28a745');
            });
        }
    }


    // --- SIMULACIÓN DE ÁRBOL ---
    function drawTreeExample() {
        const ctx = document.getElementById('canvas-ejemplo-arbol').getContext('2d');
        const groundY = 220;
        
        // Definir un ángulo solar (inclinación de los rayos)
        const sunAngle = Math.PI / 6; // 30 grados, por ejemplo

        // Limpiar lienzo
        ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

        // Suelo
        ctx.strokeStyle = '#8B4513';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(0, groundY); ctx.lineTo(ctx.canvas.width, groundY); ctx.stroke();

        // --- Objeto 1: Persona ---
        const personActualHeight = 1.7; // Altura real
        const personDrawHeight = 80; // Altura en el dibujo
        const personDrawX = 300; // Posición X de la base de la persona
        const personDrawShadow = personDrawHeight / Math.tan(sunAngle);

        // Triángulo de la persona
        ctx.fillStyle = 'rgba(52, 152, 219, 0.7)'; // Azul
        ctx.beginPath();
        ctx.moveTo(personDrawX - personDrawShadow, groundY); // Fin de la sombra
        ctx.lineTo(personDrawX, groundY); // Base de la persona
        ctx.lineTo(personDrawX, groundY - personDrawHeight); // Cima de la persona
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#2980b9'; ctx.lineWidth = 2; ctx.stroke(); // Contorno

        // Rayo de sol para la persona
        ctx.strokeStyle = '#f1c40f'; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(personDrawX - personDrawShadow, groundY);
        ctx.lineTo(personDrawX, groundY - personDrawHeight);
        ctx.stroke();

        // --- Objeto 2: Árbol ---
        const treeDrawHeight = 150; // Altura en el dibujo
        const treeDrawX = 700; // Posición X de la base del árbol
        const treeDrawShadow = treeDrawHeight / Math.tan(sunAngle);

        // Triángulo del árbol
        ctx.fillStyle = 'rgba(39, 174, 96, 0.7)'; // Verde
        ctx.beginPath();
        ctx.moveTo(treeDrawX - treeDrawShadow, groundY); // Fin de la sombra
        ctx.lineTo(treeDrawX, groundY); // Base del árbol
        ctx.lineTo(treeDrawX, groundY - treeDrawHeight); // Cima del árbol
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#27ae60'; ctx.lineWidth = 2; ctx.stroke(); // Contorno

        // Rayo de sol para el árbol
        ctx.strokeStyle = '#f1c40f'; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(treeDrawX - treeDrawShadow, groundY);
        ctx.lineTo(treeDrawX, groundY - treeDrawHeight);
        ctx.stroke();
        
        // Etiquetas de texto (coinciden con los valores del problema)
        ctx.fillStyle = 'black';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        
        ctx.fillText('1.7 m', personDrawX + 20, groundY - personDrawHeight / 2);
        ctx.fillText('Sombra: 2 m', personDrawX - personDrawShadow / 2, groundY + 20);
        
        ctx.fillText('h = ?', treeDrawX + 20, groundY - treeDrawHeight / 2);
        ctx.fillText('Sombra: 6 m', treeDrawX - treeDrawShadow / 2, groundY + 20);
    }
    
    // --- SECCIÓN 2: EXPLORA ---
    const exploraCanvas = document.getElementById('canvas-explora');
    const exploraCtx = exploraCanvas.getContext('2d');
    const ratioSlider = document.getElementById('ratio-slider');
    const ratioValueSpan = document.getElementById('ratio-value');

    let triangleA = [{ x: 100, y: 250 }, { x: 250, y: 250 }, { x: 150, y: 100 }];
    let draggingPoint = null;

    function drawExplora() {
        exploraCtx.clearRect(0, 0, exploraCanvas.width, exploraCanvas.height);
        const ratio = parseFloat(ratioSlider.value);

        drawTriangleInExplora(exploraCtx, triangleA, '#0077c2', 'A', 50);
        const triangleB = triangleA.map(p => ({ x: p.x * ratio, y: p.y * ratio }));
        drawTriangleInExplora(exploraCtx, triangleB, '#28a745', 'B', 400);
    }
    
    function drawTriangleInExplora(ctx, points, color, label, offset = 0) {
        ctx.beginPath();
        ctx.moveTo(points[0].x + offset, points[0].y);
        ctx.lineTo(points[1].x + offset, points[1].y);
        ctx.lineTo(points[2].x + offset, points[2].y);
        ctx.closePath();
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.stroke();

        if (label === 'A') {
            points.forEach(p => {
                ctx.beginPath();
                ctx.arc(p.x + offset, p.y, 8, 0, Math.PI * 2);
                ctx.fillStyle = (p === draggingPoint) ? '#e74c3c' : '#c0392b';
                ctx.fill();
            });
        }
    }
    
    ratioSlider.addEventListener('input', () => {
        ratioValueSpan.textContent = ratioSlider.value;
        drawExplora();
    });

    function getMousePos(canvas, evt) {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        return {
            x: (evt.clientX - rect.left) * scaleX,
            y: (evt.clientY - rect.top) * scaleY
        };
    }
    
    exploraCanvas.addEventListener('mousedown', (e) => {
        const mousePos = getMousePos(exploraCanvas, e);
        triangleA.forEach(point => {
            const dist = Math.sqrt((mousePos.x - (point.x + 50)) ** 2 + (mousePos.y - point.y) ** 2);
            if (dist < 10) draggingPoint = point;
        });
    });

    exploraCanvas.addEventListener('mousemove', (e) => {
        if (draggingPoint) {
            const mousePos = getMousePos(exploraCanvas, e);
            draggingPoint.x = mousePos.x - 50;
            draggingPoint.y = mousePos.y;
            drawExplora();
        }
    });

    exploraCanvas.addEventListener('mouseup', () => { draggingPoint = null; });
    exploraCanvas.addEventListener('mouseleave', () => { draggingPoint = null; });


    // --- SECCIÓN 3: PRACTICA ---
    const quizContainer = document.getElementById('quiz-container');
    const submitButton = document.getElementById('submit-quiz');
    const quizResults = document.getElementById('quiz-results');

    const quizQuestions = [
        { 
            question: "Un triángulo tiene ángulos de 40° y 60°. Otro tiene ángulos de 40° y 80°. ¿Son semejantes?", 
            options: ["Sí, por el criterio AA", "No, sus ángulos no coinciden", "Falta información"], 
            answer: "Sí, por el criterio AA",
            explanation: "Los ángulos de un triángulo suman 180°. El primer triángulo tiene un tercer ángulo de 180°-40°-60° = 80°. Como ambos triángulos tienen ángulos de 40° y 80°, son semejantes por el criterio Ángulo-Ángulo (AA)."
        },
        { 
            question: "Un poste de 10m proyecta una sombra de 5m. A la misma hora, un edificio proyecta una sombra de 20m. ¿Cuál es la altura del edificio?", 
            options: ["20m", "30m", "40m"], 
            answer: "40m",
            explanation: "Se establece una proporción: (altura del edificio / altura del poste) = (sombra del edificio / sombra del poste). Es decir, h/10 = 20/5. Al despejar h, obtenemos h = 10 * (20/5) = 10 * 4 = 40 metros."
        },
        { 
            question: "Un triángulo con lados 3, 4, 5 es semejante a otro con lados 6, 8, 10. ¿Qué criterio se aplica?", 
            options: ["LAL", "AA", "LLL"], 
            answer: "LLL",
            explanation: "Se comprueba si los lados correspondientes son proporcionales. 6/3 = 2, 8/4 = 2, y 10/5 = 2. Como la razón es la misma (k=2) para los tres pares de lados, son semejantes por el criterio Lado-Lado-Lado (LLL)."
        },
        { 
            question: "Si la razón de semejanza entre los lados de dos triángulos es k=2, ¿cuál es la razón entre sus áreas?", 
            options: ["Es la misma, 2", "Es la mitad, 1", "Es el cuadrado, 4"], 
            answer: "Es el cuadrado, 4",
            explanation: "La razón de las áreas de dos figuras semejantes es igual al cuadrado de la razón de semejanza de sus lados. Si la razón de los lados es k, la razón de las áreas es k². En este caso, 2² = 4."
        }
    ];

    function loadQuiz() {
        quizContainer.innerHTML = quizQuestions.map((q, index) => `
            <div class="quiz-question" id="question-${index}">
                <p>${index + 1}. ${q.question}</p>
                <div class="options">
                    ${q.options.map(option => `<label><input type="radio" name="question${index}" value="${option}"> ${option}</label>`).join('')}
                </div>
                <div class="feedback"></div>
            </div>
        `).join('');
    }

    submitButton.addEventListener('click', () => {
        let score = 0;
        document.querySelectorAll('.feedback').forEach(f => f.style.display = 'none');

        quizQuestions.forEach((q, index) => {
            const container = document.getElementById(`question-${index}`);
            const feedbackEl = container.querySelector('.feedback');
            const selectedOption = container.querySelector(`input[name="question${index}"]:checked`);
            
            if (selectedOption) {
                if (selectedOption.value === q.answer) {
                    score++;
                } else {
                    feedbackEl.innerHTML = `Incorrecto. La respuesta correcta es <strong>${q.answer}</strong>. <br><br><em><strong>Porqué:</strong> ${q.explanation}</em>`;
                    feedbackEl.style.display = 'block';
                }
            } else {
                feedbackEl.innerHTML = `No has seleccionado una respuesta. La correcta es <strong>${q.answer}</strong>. <br><br><em><strong>Porqué:</strong> ${q.explanation}</em>`;
                feedbackEl.style.display = 'block';
            }
        });
        
        quizResults.innerHTML = `Obtuviste ${score} de ${quizQuestions.length} respuestas correctas.`;
        quizResults.style.color = (score === quizQuestions.length) ? 'green' : '#c0392b';
    });

    // --- INICIALIZACIÓN DE LA APP ---
    drawCriteriaFigures();
    drawTreeExample();
    drawExplora();
    loadQuiz();
});