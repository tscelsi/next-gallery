import React from 'react'
import Head from 'next/head';
import { getGallery, REVALIDATE_SECONDS } from "../src/lib/gallery";
import Gallery, { paintingCaption } from "../src/components/Gallery";
import styles from "../src/styles/pages.module.css";

export async function getStaticProps() {
    const { paintings } = await getGallery();
    return { props: { paintings }, revalidate: REVALIDATE_SECONDS };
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
