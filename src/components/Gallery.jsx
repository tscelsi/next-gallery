import React from 'react'
import Picture, { ratioOf } from './Picture';
import { EMAIL } from '../contact';
import styles from './Gallery.module.css';

const capitalise = (text) => text.charAt(0).toUpperCase() + text.slice(1);

function Caption({ item, full = false }) {
    // Only paintings have a sale status.
    const isPainting = item.forSale !== undefined;
    const medium = [item.paint, item.material].filter(Boolean).join(" on ");
    const size = item.width && item.height ? `${item.width} × ${item.height} cm` : "";
    const price = item.price ? `$${item.price}` : "For sale";
    return (
        <>
            <p className={styles.title}>{item.title}</p>
            {item.date && <p>{item.date}</p>}
            {full && item.description && <p>{item.description}</p>}
            {full && medium && <p>{capitalise(medium)}</p>}
            {full && size && <p>{size}</p>}
            {isPainting && item.forSale && <p>{item.sold ? "Sold" : price}</p>}
            {full && isPainting && !item.forSale && <p>Not for sale</p>}
            {full && isPainting && item.forSale && !item.sold && (
                <a className={styles.enquire} href={`mailto:${EMAIL}?subject=${encodeURIComponent(item.title)}`}>Enquire</a>
            )}
        </>
    )
}

function Viewer({ items, index, onChange, onClose }) {
    const ref = React.useRef(null);
    const item = items[index];
    const step = (by) => onChange((index + by + items.length) % items.length);

    // A layout effect, so close() runs while the dialog is still in the page and can
    // hand focus back to the picture that opened it.
    React.useLayoutEffect(() => {
        const dialog = ref.current;
        dialog.showModal();
        document.documentElement.style.overflow = "hidden";
        return () => {
            document.documentElement.style.overflow = "";
            dialog.close();
        }
    }, []);

    const onKeyDown = (event) => {
        if (event.key === "ArrowLeft") step(-1);
        if (event.key === "ArrowRight") step(1);
    };

    return (
        <dialog
            ref={ref}
            className={styles.viewer}
            aria-label={item.title}
            onKeyDown={onKeyDown}
            onCancel={(event) => { event.preventDefault(); onClose(); }}
        >
            <div className={styles.bar}>
                {items.length > 1 && <>
                    <button type="button" onClick={() => step(-1)}>Previous</button>
                    <button type="button" onClick={() => step(1)}>Next</button>
                </>}
                <button type="button" onClick={onClose}>Close</button>
            </div>
            <div className={styles.stage}>
                <Picture key={item.key ?? index} item={item} objectFit="contain" sizes="(max-width: 800px) 100vw, 75vw" quality={90} placeholder="empty" priority />
            </div>
            <div className={styles.details} aria-live="polite"><Caption item={item} full /></div>
        </dialog>
    )
}

export default function Gallery({ items, columns = "four", eager = 0 }) {
    const [current, setCurrent] = React.useState(null);
    return (
        <>
            <ul className={`${styles.wall} ${styles[columns]}`}>
                {items.map((item, idx) => (
                    <li key={item.key ?? idx}>
                        <button type="button" className={styles.open} style={{ "--ratio": ratioOf(item) }} aria-label={`View ${item.title}`} onClick={() => setCurrent(idx)}>
                            <Picture item={item} sizes="(max-width: 700px) 50vw, 33vw" priority={idx < eager} />
                        </button>
                        <div className={styles.caption}><Caption item={item} /></div>
                    </li>
                ))}
            </ul>
            {current !== null && items[current] && (
                <Viewer items={items} index={current} onChange={setCurrent} onClose={() => setCurrent(null)} />
            )}
        </>
    )
}
