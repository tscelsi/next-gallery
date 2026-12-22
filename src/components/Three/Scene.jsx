import React from 'react'
import { Canvas } from "@react-three/fiber";
import * as THREE from 'three'
import NightModel from "./NightModel";
import DayModel from "./DayModel";

function Ready({ onReady }) {
    React.useEffect(onReady, [onReady]);
    return null;
}

export default function Scene({ mode, onReady }) {
    return (
        <Canvas
            camera={{ position: [0, 0.2, 1], far: 200 }}
            onCreated={({ gl }) => {
                gl.shadowMap.enabled = true;
                gl.shadowMap.type = THREE.PCFSoftShadowMap;
                gl.toneMapping = THREE.ACESFilmicToneMapping
                gl.outputEncoding = THREE.sRGBEncoding
            }}
        >
            <React.Suspense fallback={null}>
                <ambientLight intensity={0.4} color={"#C1CFFF"} />
                {mode === "light" ? <DayModel /> : <NightModel />}
                <Ready key={mode} onReady={onReady} />
            </React.Suspense>
        </Canvas>
    )
}
