const URL = "https://teachablemachine.withgoogle.com/models/d-opgTXMq/";

let recognizer;
let isLightOn = false; // Estado inicial: Luces apagadas y puerta cerrada

const startBtn = document.getElementById('start-btn');
const statusDiv = document.getElementById('status');
const detectedSoundDiv = document.getElementById('detected-sound');

startBtn.addEventListener('click', async () => {
    startBtn.disabled = true;
    startBtn.textContent = "Cargando modelo de IA...";
    statusDiv.textContent = "Por favor, concede permisos de micrófono si el navegador lo solicita.";
    await init();
});

async function createModel() {
    const checkpointURL = URL + "model.json";
    const metadataURL = URL + "metadata.json";

    const recognizer = speechCommands.create(
        "BROWSER_FFT",
        undefined,
        checkpointURL,
        metadataURL
    );

    await recognizer.ensureModelLoaded();
    return recognizer;
}

async function init() {
    try {
        recognizer = await createModel();
        const classLabels = recognizer.wordLabels();
        
        statusDiv.innerHTML = "Modelo cargado.<br><strong>¡Escuchando!</strong><br>Aplausos = Apagar Luces/Cerrar | Llaves = Encender Luces/Abrir";
        startBtn.textContent = "Micrófono Activo";

        recognizer.listen(result => {
            const scores = result.scores;
            let maxScore = 0;
            let bestClassIndex = 0;
            
            // Encontrar la clase con mayor probabilidad
            for (let i = 0; i < classLabels.length; i++) {
                if (scores[i] > maxScore) {
                    maxScore = scores[i];
                    bestClassIndex = i;
                }
            }

            const detectedLabel = classLabels[bestClassIndex];
            
            // Imprimir la probabilidad en tiempo real en la consola del navegador
            console.log(`Sonido Detectado: ${detectedLabel} | Probabilidad: ${(maxScore * 100).toFixed(2)}%`);
            
            // Mostrar visualmente el sonido detectado
            if (maxScore > 0.4) {
                detectedSoundDiv.textContent = `Sonido: ${detectedLabel} (${(maxScore * 100).toFixed(1)}%)`;
            }

            // Validar la probabilidad
            if (maxScore > 0.6) {
                const labelLower = detectedLabel.toLowerCase();
                
                // Aplausos: Apagar luces y cerrar puerta
                if ((bestClassIndex === 2 || labelLower.includes('aplauso')) && isLightOn) {
                    turnOffLights();
                } 
                // Llaves: Encender luces y abrir puerta
                else if ((bestClassIndex === 3 || labelLower.includes('llave')) && !isLightOn) {
                    turnOnLights();
                }
            }
            
        }, {
            includeSpectrogram: false,
            probabilityThreshold: 0.6,
            invokeCallbackOnNoiseAndUnknown: true,
            overlapFactor: 0.50
        });
    } catch (error) {
        console.error("Error al iniciar el modelo:", error);
        statusDiv.textContent = "Error al iniciar. Asegúrate de dar permisos de micrófono.";
        startBtn.textContent = "Error";
    }
}

function turnOnLights() {
    isLightOn = true;
    console.log("Acción: Encendiendo luces y abriendo puerta...");

    // Activar variables CSS de iluminación
    document.body.classList.add('lights-on');

    // Animación física de la puerta abriendo
    gsap.to('.door', { 
        rotationY: -105, 
        duration: 1.5, 
        ease: "power2.out" 
    });
}

function turnOffLights() {
    isLightOn = false;
    console.log("Acción: Apagando luces y cerrando puerta...");

    // Desactivar variables CSS de iluminación
    document.body.classList.remove('lights-on');

    // Animación física de la puerta cerrando
    gsap.to('.door', { 
        rotationY: 0, 
        duration: 1.5, 
        ease: "power2.inOut" 
    });
}

// Asegurar valores iniciales con GSAP
gsap.set('.door', { transformOrigin: "left center" });
