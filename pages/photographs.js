import React from 'react'
import Head from 'next/head';
import { getGallery, REVALIDATE_SECONDS } from "../src/lib/gallery";
import Gallery, { photoCaption } from "../src/components/Gallery";
import styles from "../src/styles/pages.module.css";

export async function getStaticProps() {
    const { photographs } = await getGallery();
    return { props: { photos: photographs }, revalidate: REVALIDATE_SECONDS };
}

export default function Photography({ photos }) {
    return (
        <div className={styles.page}>
            <Head>
                <title>Photographs by Alison Ray</title>
            </Head>
            <h1 className={styles.heading}>Photographs</h1>
            <Gallery items={photos} renderCaption={photoCaption} rowHeight="clamp(200px, 21vw, 310px)" eager={3} />
        </div>
    )
}
