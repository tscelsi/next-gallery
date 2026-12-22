import React from 'react'
import styles from './Layout.module.css';

export default function MainContainer({ children }) {
    return <main className={styles.main}>{children}</main>
}
