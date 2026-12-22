import * as React from 'react';
import Head from 'next/head';
import Image from "next/image";
import { getPlaiceholder } from "plaiceholder";
import { EMAIL, PHONE, PHONE_HREF } from '../src/contact';
import styles from "../src/styles/pages.module.css";

export async function getStaticProps(context) {
  const { base64, img } = await getPlaiceholder("/misty_night_vase.png")
  return {
    props: {
      imageProps: {
        ...img,
        blurDataURL: base64
      }
    }
  }
}

export default function About({ imageProps: { src, width, height, blurDataURL } }) {
    const [copied, setCopied] = React.useState(false);
    const copy = async () => {
        await navigator.clipboard.writeText(EMAIL);
        setCopied(true);
    }

    return (
        <div className={styles.about}>
            <Head>
                <title>About Alison Ray</title>
            </Head>
            <div>
                <h1 className={styles.heading}>About Alison</h1>
                <p>
                    Alison grew up in Canberra and studied Art Education in Sydney.
                    Even though her working life took her in a completely different direction,
                    she has always drawn and painted in some way or another. During the pandemic,
                    Alison&apos;s garden in Melbourne provided the flowers for most of the paintings you see here.
                    She has been painting camellias through 2020.
                    This may continue into 2021 but there is a plan for some landscapes too!
                </p>
                <div className={styles.contact}>
                    <a href={PHONE_HREF}>{PHONE}</a>
                </div>
                <div className={styles.contact}>
                    <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
                    <button type="button" onClick={copy} aria-live="polite">{copied ? "Copied" : "Copy"}</button>
                </div>
            </div>
            <div className={styles.frame}>
                <Image src={src} width={width} height={height} layout="responsive" sizes="(max-width: 800px) 100vw, 58vw" placeholder="blur" blurDataURL={blurDataURL} alt="A painting of a vase of flowers under a soft light in a dark room" />
            </div>
        </div>
    );
}
