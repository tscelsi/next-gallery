import React from 'react'
import Head from 'next/head';
import { getPlaiceholder } from "plaiceholder";
import getPhotographs from "../src/utils/getPhotographs";
import Gallery, { photoCaption } from "../src/components/Gallery";
import styles from "../src/styles/pages.module.css";

export async function getStaticProps(context) {
    // load images
    const photos = getPhotographs();
    let plaiceHolderPhotos = [];
    for (let i = 0; i < photos.length; i++) {
        const p = photos[i];
        const { base64, img } = await getPlaiceholder(p.src)
        plaiceHolderPhotos.push({
            ...p,
            imageProps: {
                ...img,
                blurDataURL: base64
            }
        })
    }
    return {
        props: {
            photos: plaiceHolderPhotos
        },
    }
}

export default function Photography({ photos }) {
    return (
        <div className={styles.page}>
            <Head>
                <title>Photographs by Alison Ray</title>
            </Head>
            <h1 className={styles.heading}>Photographs</h1>
            <Gallery items={photos} renderCaption={photoCaption} rowHeight={310} eager={3} />
        </div>
    )
}
