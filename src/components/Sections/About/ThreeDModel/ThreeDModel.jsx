// src/components/ThreeDModel.js
import { Suspense, useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { Box3, MathUtils, Vector3 } from 'three';

// How far the model bobs up and down, as a fraction of its own height.
const BOB_AMOUNT = 0.03;
// Space to leave around the model (1 = touching the edges of the card).
const FIT_MARGIN = 1.1;

function AnimatedModel({ url }) {
    const spinRef = useRef();
    const bobRef = useRef();
    const { scene } = useGLTF(url);
    const camera = useThree((state) => state.camera);
    const size = useThree((state) => state.size);

    // Measure the posed model (precise = include skinning) once it's loaded.
    const { center, dims } = useMemo(() => {
        scene.updateMatrixWorld(true);
        const box = new Box3().setFromObject(scene, true);
        return { center: box.getCenter(new Vector3()), dims: box.getSize(new Vector3()) };
    }, [scene]);

    // Move the camera so the model fills the canvas, and refit on resize.
    useLayoutEffect(() => {
        const aspect = size.width / size.height;
        const vFov = MathUtils.degToRad(camera.fov);
        // The model spins, so use its widest horizontal extent for the width.
        const width = Math.max(dims.x, dims.z);
        const height = dims.y * (1 + 2 * BOB_AMOUNT);
        const distForHeight = height / 2 / Math.tan(vFov / 2);
        const distForWidth = width / 2 / (Math.tan(vFov / 2) * aspect);
        const distance = Math.max(distForHeight, distForWidth) * FIT_MARGIN + width / 2;

        camera.position.set(0, 0, distance);
        camera.near = distance / 100;
        camera.far = distance * 100;
        camera.lookAt(0, 0, 0);
        camera.updateProjectionMatrix();
    }, [camera, size.width, size.height, dims]);

    useFrame((state) => {
        if (!spinRef.current || !bobRef.current) return;
        // Spin
        spinRef.current.rotation.y += 0.01;
        // Bob, scaled to the model's size
        bobRef.current.position.y =
            Math.sin(state.clock.getElapsedTime() * 2) * BOB_AMOUNT * dims.y;
    });

    return (
        <group ref={bobRef}>
            <group ref={spinRef}>
                {/* Offset the model so its centre sits on the spin axis */}
                <primitive object={scene} position={[-center.x, -center.y, -center.z]} />
            </group>
        </group>
    );
}

const ThreeDModel = ({ modelUrl }) => {
    return (
        // Purely decorative: pointer-events off so touches/scrolls pass through to the page.
        <div style={{ width: '100%', height: '100%', pointerEvents: 'none' }}>
            <Canvas camera={{ fov: 35 }} style={{ pointerEvents: 'none' }}>
                <ambientLight intensity={3} />
                <pointLight position={[10, 10, 10]} />
                <Suspense fallback={null}>
                    <AnimatedModel url={modelUrl} />
                </Suspense>
            </Canvas>
        </div>
    );
};

export default ThreeDModel;
