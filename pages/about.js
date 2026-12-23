import * as React from 'react';
import Head from 'next/head';
import Image from "next/image";
import dynamic from 'next/dynamic';
import useMediaQuery from '@mui/material/useMediaQuery';
import styles from "../src/styles/pages.module.css";

const Scene = dynamic(() => import("../src/components/Three/Scene"), { ssr: false });

export default function About() {
    const showScene = useMediaQuery('(min-width: 801px) and (prefers-reduced-motion: no-preference)');
    const [ready, setReady] = React.useState(false);
    const onReady = React.useCallback(() => setReady(true), []);
    const sceneReady = showScene && ready;

    return (
        <div className={styles.about}>
            <Head>
                <title>About Alison Ray</title>
            </Head>
            <div>
                <h1 className={styles.heading}>About</h1>
                <p className={styles.lede}>
                    Alison grew up in Canberra and studied Art Education in Sydney.
                    Even though her working life took her in a completely different direction,
                    she has always drawn and painted in some way or another.
                </p>
                <p>
                    During the pandemic, Alison&apos;s garden in Melbourne provided the flowers for most of the paintings you see here.
                    She has been painting camellias through 2020.
                    This may continue into 2021 but there is a plan for some landscapes too!
                </p>
            </div>
            <div className={styles.scene}>
                {/* A still of the same painting in the dark, shown until the 3D scene has loaded. */}
                <div className={sceneReady ? styles.hidden : undefined}>
                    <Image src="/misty_night_vase.png" layout="fill" objectFit="cover" sizes="(max-width: 800px) 100vw, 50vw" priority alt="A painting of a vase of flowers under a soft light in a dark room" />
                </div>
                {showScene && (
                    <div className={sceneReady ? undefined : styles.hidden} aria-hidden>
                        <Scene onReady={onReady} />
                    </div>
                )}
            </div>
        </div>
    );
}
