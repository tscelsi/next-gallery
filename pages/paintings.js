import React from 'react'
import Head from 'next/head';
import { getPlaiceholder } from "plaiceholder";
import getPaintings from "../src/utils/getPaintings";
import Gallery, { paintingCaption } from "../src/components/Gallery";
import styles from "../src/styles/pages.module.css";

export async function getStaticProps(context) {
    // load images
    const paintings = getPaintings();
    let plaiceHolderPaintings = [];
    for (let i = 0; i < paintings.length; i++) {
        const p = paintings[i];
        const { base64, img } = await getPlaiceholder(p.src)
        plaiceHolderPaintings.push({
            ...p,
            imageProps: {
                ...img,
                blurDataURL: base64
            }
        })
    }
    return {
        props: {
            paintings: plaiceHolderPaintings
        },
    }
}

export default function Painting({ paintings }) {
    return (
        <div className={styles.page}>
            <Head>
                <title>Paintings by Alison Ray</title>
            </Head>
            <h1 className={styles.heading}>Paintings</h1>
            <Gallery items={paintings} renderCaption={paintingCaption} eager={3} />
        </div>
    )
}
