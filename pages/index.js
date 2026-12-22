import React from 'react'
import Head from 'next/head';
import Image from 'next/image';
import NextLink from 'next/link';
import dynamic from 'next/dynamic';
import { getPlaiceholder } from "plaiceholder";
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import Gallery, { paintingCaption, photoCaption, shortCaption } from "../src/components/Gallery";
import getPaintings from "../src/utils/getPaintings";
import getPhotographs from "../src/utils/getPhotographs";
import styles from "../src/styles/pages.module.css";

const Scene = dynamic(() => import("../src/components/Three/Scene"), { ssr: false });

const withPlaceholder = async (item) => {
    const { base64, img } = await getPlaiceholder(item.src);
    return { ...item, imageProps: { ...img, blurDataURL: base64 } };
}

export async function getStaticProps() {
    return {
        props: {
            paintings: await Promise.all(getPaintings().slice(0, 4).map(withPlaceholder)),
            photos: await Promise.all(getPhotographs().slice(0, 4).map(withPlaceholder)),
        },
    }
}

export default function Home({ paintings, photos }) {
    const { mode } = useTheme().palette;
    const showScene = useMediaQuery('(min-width: 801px) and (prefers-reduced-motion: no-preference)');
    const [readyMode, setReadyMode] = React.useState(null);
    const onReady = React.useCallback(() => setReadyMode(mode), [mode]);
    const sceneReady = showScene && readyMode === mode;

    return (
        <>
            <Head>
                <title>Alison Ray, paintings and photographs</title>
                <meta name="description" content="Paintings and photographs by Alison Ray." />
            </Head>
            <div className={styles.hero}>
                <div>
                    <h1 className={styles.name}>Alison Ray</h1>
                    <p className={styles.intro}>Paintings and photographs</p>
                </div>
                <div className={styles.art}>
                    {/* The same painting as the 3D scene, shown until the scene has loaded. */}
                    <div className={`${styles.poster} ${sceneReady ? styles.hidden : ""}`}>
                        <Image src="/_paintings/blue_vase_of_flowers.jpg" alt="Blue vase of flowers, a painting by Alison Ray" layout="fill" objectFit="contain" sizes="(max-width: 800px) 100vw, 50vw" priority />
                    </div>
                    {showScene && (
                        <div className={`${styles.scene} ${sceneReady ? "" : styles.hidden}`} aria-hidden>
                            <Scene mode={mode} onReady={onReady} />
                        </div>
                    )}
                </div>
            </div>
            <section className={styles.section}>
                <div className={styles.sectionHead}>
                    <h2>Paintings</h2>
                    <NextLink href="/paintings"><a>See all paintings</a></NextLink>
                </div>
                <Gallery compact rowHeight={220} items={paintings} renderCaption={paintingCaption} renderThumbCaption={shortCaption} />
            </section>
            <section className={styles.section}>
                <div className={styles.sectionHead}>
                    <h2>Photographs</h2>
                    <NextLink href="/photographs"><a>See all photographs</a></NextLink>
                </div>
                <Gallery compact rowHeight={220} items={photos} renderCaption={photoCaption} renderThumbCaption={shortCaption} />
            </section>
        </>
    )
}
