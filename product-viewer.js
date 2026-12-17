
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

// =====================================
// 1. GET VIEWER ELEMENTS
// =====================================

const container = document.getElementById("viewer");

if (!container) {
    throw new Error("3D Viewer element not found!");
}

// Create loading element automatically if missing
let loading = document.getElementById("loading");

if (!loading) {

    loading = document.createElement("div");

    loading.id = "loading";

    container.appendChild(loading);

}

// Loading style
container.style.position = "relative";

loading.style.position = "absolute";
loading.style.top = "50%";
loading.style.left = "50%";
loading.style.transform = "translate(-50%, -50%)";
loading.style.color = "#ffffff";
loading.style.fontSize = "14px";
loading.style.textAlign = "center";
loading.style.zIndex = "10";
loading.style.pointerEvents = "none";


// =====================================
// 2. GET PRODUCT ID
// =====================================

const params = new URLSearchParams(
    window.location.search
);

const productId = Number(params.get("id")) || 1;


// =====================================
// 3. ALL 10 PRODUCT 3D MODELS
// =====================================

const modelPaths = {

    1: "./models/flower-bouquet.glb",

    2: "./models/headphones.glb",

    3: "./models/smart-watch.glb",

    4: "./models/running-shoes.glb",

    5: "./models/classic-watch.glb",

    6: "./models/perfume.glb",

    7: "./models/sunglasses.glb",

    8: "./models/backpack.glb",

    9: "./models/bluetooth-speaker.glb",

    10: "./models/coffee-mug.glb"

};

const modelPath = modelPaths[productId];


// =====================================
// 4. CHECK MODEL AVAILABILITY
// =====================================

if (!modelPath) {

    loading.hidden = false;

    loading.textContent = "3D model unavailable";

    console.warn("Invalid product ID:", productId);

} else {

    try {

        loading.hidden = false;

        loading.textContent = "Loading 3D Model...";


        // =====================================
        // 5. CREATE SCENE
        // =====================================

        const scene = new THREE.Scene();

        scene.background = new THREE.Color(0x151515);


        // =====================================
        // 6. CREATE CAMERA
        // =====================================

        const width = container.clientWidth || 600;
        const height = container.clientHeight || 520;

        const camera = new THREE.PerspectiveCamera(
            45,
            width / height,
            0.1,
            1000
        );

        camera.position.set(0, 0, 5);


        // =====================================
        // 7. CREATE RENDERER
        // =====================================

        const renderer = new THREE.WebGLRenderer({

            antialias: true,
            alpha: false

        });

        renderer.setSize(width, height);

        renderer.setPixelRatio(
            Math.min(window.devicePixelRatio, 2)
        );

        renderer.outputColorSpace = THREE.SRGBColorSpace;

        renderer.toneMapping = THREE.ACESFilmicToneMapping;

        renderer.toneMappingExposure = 1;

        container.appendChild(renderer.domElement);


        // =====================================
        // 8. LIGHTING
        // =====================================

        const ambientLight = new THREE.AmbientLight(
            0xffffff,
            2
        );

        scene.add(ambientLight);


        const mainLight = new THREE.DirectionalLight(
            0xffffff,
            3
        );

        mainLight.position.set(5, 8, 5);

        scene.add(mainLight);


        const fillLight = new THREE.DirectionalLight(
            0xffffff,
            1.5
        );

        fillLight.position.set(-5, 3, -5);

        scene.add(fillLight);


        const backLight = new THREE.DirectionalLight(
            0xffffff,
            1.5
        );

        backLight.position.set(0, 5, -5);

        scene.add(backLight);


        // =====================================
        // 9. ORBIT CONTROLS
        // =====================================

        const controls = new OrbitControls(
            camera,
            renderer.domElement
        );

        controls.enableDamping = true;

        controls.dampingFactor = 0.05;

        controls.enableZoom = true;

        controls.minDistance = 1;

        controls.maxDistance = 15;

        controls.enablePan = false;

        controls.autoRotate = true;

        controls.autoRotateSpeed = 1.5;


        // =====================================
        // 10. LOAD 3D MODEL
        // =====================================

        const loader = new GLTFLoader();

        const fullModelPath = new URL(
            modelPath,
            import.meta.url
        ).href;

        console.log("Product ID:", productId);

        console.log("Model URL:", fullModelPath);


        loader.load(

            fullModelPath,

            function (gltf) {

                const model = gltf.scene;


                // Calculate original dimensions
                const initialBox = new THREE.Box3().setFromObject(model);

                const initialSize = initialBox.getSize(
                    new THREE.Vector3()
                );

                const maxDimension = Math.max(
                    initialSize.x,
                    initialSize.y,
                    initialSize.z
                );


                if (
                    !Number.isFinite(maxDimension) ||
                    maxDimension === 0
                ) {

                    loading.hidden = false;

                    loading.textContent = "Invalid 3D model";

                    return;

                }


                // Normalize model size
                model.scale.setScalar(
                    3 / maxDimension
                );

                model.updateMatrixWorld(true);


                // Calculate new dimensions
                const box = new THREE.Box3().setFromObject(model);

                const center = box.getCenter(
                    new THREE.Vector3()
                );

                const size = box.getSize(
                    new THREE.Vector3()
                );


                // Center model
                model.position.sub(center);

                scene.add(model);


                // Calculate camera distance
                const radius = Math.max(
                    size.x,
                    size.y,
                    size.z
                ) / 2;


                camera.position.set(
                    0,
                    radius * 0.5,
                    radius * 3.5
                );

                camera.near = Math.max(
                    radius / 100,
                    0.01
                );

                camera.far = radius * 100;

                camera.updateProjectionMatrix();


                controls.target.set(0, 0, 0);

                controls.update();


                // Hide loading
                loading.hidden = true;


                console.log(
                    "3D Model Loaded Successfully:",
                    fullModelPath
                );

            },


            // Loading progress
            function (progress) {

                if (progress.total > 0) {

                    const percentage = Math.round(
                        (progress.loaded / progress.total) * 100
                    );

                    loading.hidden = false;

                    loading.textContent =
                        `Loading... ${percentage}%`;

                }

            },


            // Error handling
            function (error) {

                console.error(
                    "3D Model Loading Error:",
                    error
                );

                console.error(
                    "Model URL:",
                    fullModelPath
                );

                loading.hidden = false;

                loading.textContent =
                    "3D model unavailable. Check GLB file path.";

            }

        );


        // =====================================
        // 11. RESPONSIVE VIEWER
        // =====================================

        window.addEventListener("resize", () => {

            const newWidth = container.clientWidth;

            const newHeight = container.clientHeight;

            if (newWidth === 0 || newHeight === 0) {
                return;
            }

            camera.aspect = newWidth / newHeight;

            camera.updateProjectionMatrix();

            renderer.setSize(
                newWidth,
                newHeight
            );

        });


        // =====================================
        // 12. ANIMATION
        // =====================================

        function animate() {

            requestAnimationFrame(animate);

            controls.update();

            renderer.render(scene, camera);

        }

        animate();


    } catch (error) {

        console.error("3D Viewer Error:", error);

        loading.hidden = false;

        loading.textContent =
            "Unable to initialize 3D viewer.";

    }

}
