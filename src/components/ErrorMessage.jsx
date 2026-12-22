import React from 'react'
import Image from 'next/image';
import NextLink from 'next/link';
import styles from '../styles/pages.module.css';

export default function ErrorMessage({ children }) {
    return (
        <div className={styles.message}>
            <h1>{children}</h1>
            <NextLink href="/"><a>Back to the home page</a></NextLink>
            <div className={styles.frame}>
                <Image src="/misty_night_vase.png" width={1920} height={1080} layout="responsive" sizes="(max-width: 960px) 100vw, 960px" alt="" />
            </div>
        </div>
    )
}
