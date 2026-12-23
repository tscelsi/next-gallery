import React from 'react'
import { EMAIL, PHONE, PHONE_HREF } from '../contact';
import styles from './Layout.module.css';

export default function Footer() {
    return (
        <footer className={styles.footer}>
            <p><a className={styles.email} href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
            <p className={styles.details}>
                Alison Ray<br />
                <a href={PHONE_HREF}>{PHONE}</a>
            </p>
        </footer>
    )
}
