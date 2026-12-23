import React from 'react'
import Head from 'next/head';
import NextLink from 'next/link';
import Gallery from "../src/components/Gallery";
import Picture, { ratioOf } from "../src/components/Picture";
import { getGallery, REVALIDATE_SECONDS } from "../src/lib/gallery";
import styles from "../src/styles/pages.module.css";

// The three paintings around the name, chosen for how they sit on the yellow: two
// small, then one large. If one is taken down, the next upright painting steps in.
const OPENING = ["comp_white_vase", "end_of_summer", "comp_blue_vase_blue_table"];

function pickOpening(paintings) {
    const chosen = OPENING.map((key) => paintings.find((p) => p.key === key));
    const spare = paintings.filter((p) => ratioOf(p) < 1 && !chosen.includes(p));
    return chosen.map((p) => p || spare.shift()).filter(Boolean);
}

export async function getStaticProps() {
    const { paintings, photographs } = await getGallery();
    return {
        props: {
            opening: pickOpening(paintings),
            newest: paintings[0] || null,
            photos: photographs.slice(0, 6),
        },
        revalidate: REVALIDATE_SECONDS,
    };
}

export default function Home({ opening, newest, photos }) {
    return (
        <>
            <Head>
                <title>Alison Ray, paintings and photographs</title>
                <meta name="description" content="Paintings and photographs by Alison Ray." />
            </Head>
            <div className={styles.opening}>
                <div className={styles.hang}>
                    {opening.map((item, idx) => (
                        <NextLink key={item.key} href="/paintings">
                            <a className={styles.piece} style={{ "--ratio": ratioOf(item) }}>
                                <Picture
                                    item={item}
                                    placeholder="empty"
                                    sizes={idx === 2 ? "(max-width: 800px) 75vw, 42vw" : "(max-width: 800px) 50vw, 20vw"}
                                    priority
                                />
                            </a>
                        </NextLink>
                    ))}
                </div>
                <h1 className={styles.name}>Alison Ray</h1>
            </div>
            {newest && (
                <NextLink href="/paintings">
                    <a className={styles.bleed}>
                        <Picture item={newest} objectFit="cover" sizes="100vw" quality={85} />
                        <span className={styles.bleedTitle}>{newest.title}{newest.date && `, ${newest.date}`}</span>
                    </a>
                </NextLink>
            )}
            <section className={styles.photos}>
                <div className={styles.photosHead}>
                    <h2>Photographs</h2>
                    <NextLink href="/photographs"><a>See them all</a></NextLink>
                </div>
                <Gallery columns="three" items={photos} />
            </section>
        </>
    )
}
