import React from 'react'
import NextLink from 'next/link';
import { useRouter } from 'next/router';
import DarkLightModeButton from './DarkLightModeButton';
import styles from './Layout.module.css';

const LINKS = [
    { href: "/paintings", label: "Paintings" },
    { href: "/photographs", label: "Photographs" },
    { href: "/about", label: "About" },
];

export default function NavBar() {
    const { pathname } = useRouter();
    return (
        <header className={styles.header}>
            {/* The home page already carries the name at full size. */}
            {pathname !== "/" && <NextLink href="/"><a className={styles.wordmark}>Alison Ray</a></NextLink>}
            <nav className={styles.nav} aria-label="Main">
                {LINKS.map(({ href, label }) => (
                    <NextLink key={href} href={href}>
                        <a aria-current={pathname === href ? "page" : undefined}>{label}</a>
                    </NextLink>
                ))}
                <DarkLightModeButton />
            </nav>
        </header>
    )
}
