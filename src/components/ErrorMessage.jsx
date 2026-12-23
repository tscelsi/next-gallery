import React from 'react'
import NextLink from 'next/link';
import styles from '../styles/pages.module.css';

export default function ErrorMessage({ children }) {
    return (
        <div className={styles.message}>
            <h1>{children}</h1>
            <NextLink href="/"><a>Back to the home page</a></NextLink>
        </div>
    )
}
