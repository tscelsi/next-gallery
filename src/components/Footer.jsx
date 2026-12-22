import React from 'react'
import { EMAIL, PHONE, PHONE_HREF } from '../contact';
import styles from './Layout.module.css';

export default function Footer() {
    return (
        <footer className={styles.footer}>
            <span>Alison Ray</span>
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <a href={PHONE_HREF}>{PHONE}</a>
        </footer>
    )
}
