
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

// =====================================
// 1. CONFIGURATION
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

const loader = new GLTFLoader();
const viewers = new Map();
const modelCache = new Map();

let animationFrame = null;

// =====================================
// 2. MODEL CACHE
// =====================================

function getModel(productId) {

    if (modelCache.has(productId)) {
        return modelCache.get(productId);
    }

    const path = modelPaths[productId];

    if (!path) {
        return Promise.reject(new Error("Model path not found"));
    }

    const promise = new Promise((resolve, reject) => {

        loader.load(
            new URL(path, document.baseURI).href,
            gltf => resolve(gltf.scene),
            undefined,
            reject
        );

    });

    modelCache.set(productId, promise);

    promise.catch(() => modelCache.delete(productId));

    return promise;
}

// =====================================
// 3. SCENE
// =====================================

function createScene() {

    const scene = new THREE.Scene();

    scene.add(new THREE.AmbientLight(0xffffff, 2));

    const light = new THREE.DirectionalLight(0xffffff, 2.5);
    light.position.set(5, 8, 5);
    scene.add(light);

    const fill = new THREE.DirectionalLight(0xffffff, 1);
    fill.position.set(-5, 3, -5);
    scene.add(fill);

    return scene;
}

// =====================================
// 4. RENDER ONE VIEWER
// =====================================

function renderViewer(viewer) {

    if (
        !viewer.renderer ||
        !viewer.modelLoaded ||
        !viewer.container.isConnected
    ) return;

    viewer.renderer.render(viewer.scene, viewer.camera);
}

// =====================================
// 5. SHARED ANIMATION LOOP
// =====================================

function animate() {

    animationFrame = null;

    let needsAnotherFrame = false;

    for (const viewer of viewers.values()) {

        if (!viewer.active || !viewer.modelLoaded) continue;

        if (viewer.rotating || viewer.dampingFrames > 0) {

            viewer.controls.update();
            renderViewer(viewer);

            if (viewer.dampingFrames > 0) {
                viewer.dampingFrames--;
            }

            if (viewer.rotating || viewer.dampingFrames > 0) {
                needsAnotherFrame = true;
            }
        }
    }

    if (needsAnotherFrame) {
        animationFrame = requestAnimationFrame(animate);
    }
}

function requestAnimation() {

    if (animationFrame === null) {
        animationFrame = requestAnimationFrame(animate);
    }
}

// =====================================
// 6. START / STOP ROTATION
// =====================================

function startRotation(viewer) {

    if (!viewer.active || !viewer.modelLoaded) return;

    viewer.rotating = true;
    viewer.controls.autoRotate = true;

    requestAnimation();
}

function stopRotation(viewer) {

    viewer.rotating = false;

    if (viewer.controls) {
        viewer.controls.autoRotate = false;
    }

    renderViewer(viewer);
}

// =====================================
// 7. CREATE VIEWER
// =====================================

async function createViewer(container, viewer) {

    if (viewer.active || !container.isConnected) return;

    viewer.active = true;

    const generation = ++viewer.generation;

    const loading = container.querySelector(".viewer-loading");

    try {

        const width = container.clientWidth || 250;
        const height = container.clientHeight || 250;

        const renderer = new THREE.WebGLRenderer({
            antialias: false,
            alpha: true,
            powerPreference: "low-power"
        });

        viewer.renderer = renderer;

        renderer.setPixelRatio(1);
        renderer.setSize(width, height);
        renderer.outputColorSpace = THREE.SRGBColorSpace;

        renderer.domElement.style.width = "100%";
        renderer.domElement.style.height = "100%";
        renderer.domElement.style.display = "block";

        container.appendChild(renderer.domElement);

        const scene = createScene();

        const camera = new THREE.PerspectiveCamera(
            45,
            width / height,
            0.1,
            1000
        );

        camera.position.set(0, 0, 5);

        const controls = new OrbitControls(
            camera,
            renderer.domElement
        );

        controls.enableDamping = true;
        controls.dampingFactor = 0.08;
        controls.enableZoom = true;
        controls.enablePan = false;

        // No automatic rotation initially
        controls.autoRotate = false;
        controls.autoRotateSpeed = 2;

        viewer.scene = scene;
        viewer.camera = camera;
        viewer.controls = controls;

        const originalModel = await getModel(viewer.productId);

        if (
            !container.isConnected ||
            viewer.generation !== generation
        ) return;

        const model = originalModel.clone(true);

        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());

        const maxDimension = Math.max(size.x, size.y, size.z);

        if (!Number.isFinite(maxDimension) || maxDimension <= 0) {
            throw new Error("Invalid 3D model");
        }

        model.scale.setScalar(2.5 / maxDimension);
        model.updateMatrixWorld(true);

        const centeredBox = new THREE.Box3().setFromObject(model);
        const center = centeredBox.getCenter(new THREE.Vector3());
        const finalSize = centeredBox.getSize(new THREE.Vector3());

        model.position.sub(center);

        scene.add(model);

        const radius = Math.max(
            finalSize.x,
            finalSize.y,
            finalSize.z
        ) / 2;

        camera.position.set(0, radius * 0.5, radius * 3.5);

        camera.near = Math.max(radius / 100, 0.01);
        camera.far = Math.max(radius * 100, 100);
        camera.updateProjectionMatrix();

        controls.target.set(0, 0, 0);
        controls.minDistance = Math.max(radius * 1.2, 0.1);
        controls.maxDistance = Math.max(radius * 8, 1);
        controls.update();

        viewer.model = model;
        viewer.modelLoaded = true;

        // Dragging / zooming updates the static preview
        controls.addEventListener("change", () => {
            renderViewer(viewer);
        });

        // Mouse hover starts rotation
        renderer.domElement.addEventListener("pointerenter", event => {
            if (event.pointerType === "mouse") {
                startRotation(viewer);
            }
        });

        // Mouse leaving stops rotation
        renderer.domElement.addEventListener("pointerleave", event => {
            if (event.pointerType === "mouse") {
                stopRotation(viewer);
            }
        });

        // Touch / click toggles rotation on mobile
        renderer.domElement.addEventListener("click", event => {

            if (event.pointerType === "touch") {
                if (viewer.rotating) {
                    stopRotation(viewer);
                } else {
                    startRotation(viewer);
                }
            }

        });

        // Render the static preview immediately
        renderViewer(viewer);

        if (loading) loading.remove();

    } catch (error) {

        console.error("3D Viewer Error:", viewer.productId, error);

        if (viewer.generation === generation) {

            if (loading) {
                loading.textContent = "3D preview unavailable";
            }

            disposeViewer(viewer);
        }
    }
}

// =====================================
// 8. DISPOSE VIEWER
// =====================================

function disposeViewer(viewer) {

    viewer.generation++;

    stopRotation(viewer);

    if (viewer.controls) {
        viewer.controls.dispose();
        viewer.controls = null;
    }

    if (viewer.scene && viewer.model) {
        viewer.scene.remove(viewer.model);
    }

    if (viewer.renderer) {

        const renderer = viewer.renderer;

        renderer.dispose();
        renderer.forceContextLoss();
        renderer.domElement.remove();

        viewer.renderer = null;
    }

    viewer.scene = null;
    viewer.camera = null;
    viewer.model = null;

    viewer.modelLoaded = false;
    viewer.active = false;
}

// =====================================
// 9. INITIALIZE PRODUCT VIEWERS
// =====================================

function initializeProductViewers() {

    document.querySelectorAll(".product-3d-viewer").forEach(container => {

        if (viewers.has(container)) return;

        const productId = Number(container.dataset.productId);

        const viewer = {
            container,
            productId,
            active: false,
            modelLoaded: false,
            rotating: false,
            dampingFrames: 0,
            generation: 0,
            renderer: null,
            scene: null,
            camera: null,
            controls: null,
            model: null
        };

        viewers.set(container, viewer);

        resizeObserver.observe(container);
        intersectionObserver.observe(container);
    });

    // Remove viewers belonging to deleted cards
    for (const [container, viewer] of viewers) {

        if (!container.isConnected) {

            intersectionObserver.unobserve(container);
            resizeObserver.unobserve(container);

            disposeViewer(viewer);
            viewers.delete(container);
        }
    }
}

// =====================================
// 10. LAZY LOAD WHEN VISIBLE
// =====================================

const intersectionObserver = new IntersectionObserver(entries => {

    entries.forEach(entry => {

        if (!entry.isIntersecting) return;

        const viewer = viewers.get(entry.target);

        if (viewer && !viewer.active) {
            createViewer(entry.target, viewer);
        }

    });

}, {
    rootMargin: "100px",
    threshold: 0.05
});

// =====================================
// 11. RESIZE
// =====================================

const resizeObserver = new ResizeObserver(entries => {

    entries.forEach(entry => {

        const viewer = viewers.get(entry.target);

        if (!viewer || !viewer.renderer || !viewer.camera) return;

        const width = entry.contentRect.width;
        const height = entry.contentRect.height;

        if (!width || !height) return;

        viewer.camera.aspect = width / height;
        viewer.camera.updateProjectionMatrix();

        viewer.renderer.setSize(width, height);

        renderViewer(viewer);
    });

});

// =====================================
// 12. START SYSTEM
// =====================================

window.initializeStore3D = function () {
    initializeProductViewers();
};

window.initializeStore3D();

const productContainer = document.getElementById("product-container");

if (productContainer) {

    let updateScheduled = false;

    const mutationObserver = new MutationObserver(() => {

        if (updateScheduled) return;

        updateScheduled = true;

        requestAnimationFrame(() => {
            updateScheduled = false;
            window.initializeStore3D();
        });

    });

    mutationObserver.observe(productContainer, {
        childList: true,
        subtree: true
    });
}

console.log("ShopEase Interactive 3D System Ready!");
