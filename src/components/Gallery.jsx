import React from 'react'
import Image from 'next/image';
import CloseIcon from '@mui/icons-material/Close';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import styles from './Gallery.module.css';

const ratioOf = ({ imageProps, imgWidth, imgHeight }) =>
    (imageProps?.width || imgWidth) / (imageProps?.height || imgHeight) || 1;

function Picture({ item, ...props }) {
    const { src, blurDataURL } = item.imageProps ?? item;
    return (
        <Image
            layout="fill"
            src={src}
            alt={item.title}
            blurDataURL={blurDataURL}
            placeholder={blurDataURL ? "blur" : "empty"}
            {...props}
        />
    )
}

function Viewer({ items, index, onChange, onClose, renderCaption }) {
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
                    <button type="button" aria-label="Previous" onClick={() => step(-1)}><ArrowBackIcon /></button>
                    <button type="button" aria-label="Next" onClick={() => step(1)}><ArrowForwardIcon /></button>
                </>}
                <button type="button" aria-label="Close" onClick={onClose}><CloseIcon /></button>
            </div>
            <div className={styles.stage}>
                <Picture key={item.key ?? index} item={item} objectFit="contain" sizes="100vw" quality={90} placeholder="empty" priority />
            </div>
            <div className={styles.caption} aria-live="polite">{renderCaption(item)}</div>
        </dialog>
    )
}

export default function Gallery({ items, renderCaption, renderThumbCaption = renderCaption, rowHeight = "clamp(240px, 25vw, 360px)", compact = false, eager = 0 }) {
    const [current, setCurrent] = React.useState(null);
    return (
        <>
            <ul className={compact ? `${styles.rows} ${styles.compact}` : styles.rows} style={{ "--row": rowHeight }}>
                {items.map((item, idx) => (
                    <li key={item.key ?? idx} className={styles.item} style={{ "--ratio": ratioOf(item) }}>
                        <button type="button" className={styles.open} aria-label={`View ${item.title}`} onClick={() => setCurrent(idx)}>
                            <Picture
                                item={item}
                                sizes={compact ? "(max-width: 700px) 60vw, 33vw" : "(max-width: 700px) 100vw, 45vw"}
                                priority={idx < eager}
                            />
                        </button>
                        <div className={styles.caption}>{renderThumbCaption(item)}</div>
                    </li>
                ))}
            </ul>
            {current !== null && items[current] && (
                <Viewer
                    items={items}
                    index={current}
                    onChange={setCurrent}
                    onClose={() => setCurrent(null)}
                    renderCaption={renderCaption}
                />
            )}
        </>
    )
}

const capitalise = (text) => text.charAt(0).toUpperCase() + text.slice(1);

export function paintingCaption(p) {
    const medium = [p.paint, p.material].filter(Boolean).join(" on ");
    const size = p.width && p.height ? `${p.width} × ${p.height} cm` : "";
    const details = [medium && capitalise(medium), size].filter(Boolean).join(", ");
    const sold = p.forSale && p.sold;
    return (
        <>
            <p><span className={styles.title}>{p.title}</span>{p.date && <span className={styles.muted}> {p.date}</span>}</p>
            {details && <p className={styles.muted}>{details}</p>}
            <p className={sold ? `${styles.muted} ${styles.sold}` : p.forSale ? undefined : styles.muted}>
                {sold ? "Sold" : p.forSale ? (p.price ? `$${p.price}` : "For sale") : "Not for sale"}
            </p>
            {p.description && <p className={styles.muted}>{p.description}</p>}
        </>
    )
}

export function shortCaption(item) {
    return <p><span className={styles.title}>{item.title}</span>{item.date && <span className={styles.muted}> {item.date}</span>}</p>
}

export function photoCaption(p) {
    return (
        <>
            <p className={styles.title}>{p.title}</p>
            {p.description && <p className={styles.muted}>{p.description}</p>}
        </>
    )
}
