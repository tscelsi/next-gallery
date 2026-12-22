import React from 'react';
import {
    Alert, Box, Button, Card, CardActions, CardContent, Container, Dialog, DialogActions, DialogContent,
    DialogContentText, DialogTitle, Snackbar, Stack, Tab, Tabs, Typography,
} from '@mui/material';
import Image from 'next/image';
import api from './api';
import PictureForm from './PictureForm';

const NOUNS = { paintings: 'painting', photographs: 'photograph' };

const saleText = (item) => (!item.forSale ? 'Not for sale' : item.sold ? 'Sold' : `For sale, $${item.price}`);

const Grid = ({ children }) => (
    <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}>{children}</Box>
);

function Picture({ item, isPainting, children }) {
    return (
        <Card variant="outlined" component="article" aria-label={item.title} sx={{ display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ position: 'relative', height: 220, bgcolor: '#ECEAEC' }}>
                <Image src={item.src} alt="" layout="fill" objectFit="contain" sizes="320px" />
            </Box>
            <CardContent sx={{ flex: 1 }}>
                <Typography variant="h6" component="h3">{item.title}</Typography>
                {isPainting && <Typography color="text.secondary">{item.date}. {saleText(item)}</Typography>}
                {item.description && (
                    <Typography color="text.secondary" noWrap>{item.description}</Typography>
                )}
            </CardContent>
            <CardActions disableSpacing sx={{ flexWrap: 'wrap' }}>{children}</CardActions>
        </Card>
    );
}

export default function Gallery({ initialGallery }) {
    const [gallery, setGallery] = React.useState(initialGallery);
    const [collection, setCollection] = React.useState('photographs');
    const [form, setForm] = React.useState(null); // { item } while the form is open
    const [confirm, setConfirm] = React.useState(null); // { action, item }
    const [message, setMessage] = React.useState(null); // { text, severity }
    const [busy, setBusy] = React.useState(false);

    const noun = NOUNS[collection];
    const isPainting = collection === 'paintings';
    const items = gallery[collection];
    const removed = gallery.removed[collection];

    const save = async (change, text) => {
        setBusy(true);
        try {
            const result = await api('change', { ...change, collection, revision: gallery.revision });
            setGallery(result.gallery);
            setMessage(result.live
                ? { text, severity: 'success' }
                : { text: `${text} It may take a while to show on the website.`, severity: 'warning' });
        } catch (error) {
            if (error.gallery) setGallery(error.gallery);
            throw error;
        } finally {
            setBusy(false);
        }
    };

    const saveNow = (change, text) => save(change, text).catch((error) => setMessage({ text: error.message, severity: 'error' }));

    const signOut = async () => {
        await api('logout').catch(() => {});
        window.location.reload();
    };

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap">
                <Typography variant="h4" component="h1">Alison&apos;s gallery</Typography>
                <Box>
                    <Button href={`/${collection}`} target="_blank" rel="noopener">See the website</Button>
                    <Button onClick={signOut}>Sign out</Button>
                </Box>
            </Stack>

            <Tabs value={collection} onChange={(event, value) => setCollection(value)} sx={{ my: 3 }}>
                <Tab value="photographs" label="Photographs" sx={{ fontSize: 18 }} />
                <Tab value="paintings" label="Paintings" sx={{ fontSize: 18 }} />
            </Tabs>

            <Button variant="contained" size="large" disabled={busy} onClick={() => setForm({ item: null })} sx={{ mb: 4 }}>
                Add a {noun}
            </Button>

            <Grid>
                {items.map((item, index) => (
                    <Picture key={item.key} item={item} isPainting={isPainting}>
                        <Button disabled={busy} onClick={() => setForm({ item })}>Change</Button>
                        <Button disabled={busy} color="error" onClick={() => setConfirm({ action: 'remove', item })}>Remove</Button>
                        <Button
                            disabled={busy || index === 0}
                            onClick={() => saveNow({ action: 'move', key: item.key, to: 'earlier' }, 'Moved earlier.')}
                        >
                            Move earlier
                        </Button>
                        <Button
                            disabled={busy || index === items.length - 1}
                            onClick={() => saveNow({ action: 'move', key: item.key, to: 'later' }, 'Moved later.')}
                        >
                            Move later
                        </Button>
                        <Button
                            disabled={busy || index === 0}
                            onClick={() => saveNow({ action: 'move', key: item.key, to: 'first' }, 'Moved to the front.')}
                        >
                            Move to front
                        </Button>
                    </Picture>
                ))}
            </Grid>

            {removed.length > 0 && (
                <Box component="section" sx={{ mt: 8 }}>
                    <Typography variant="h5" component="h2">Removed {collection}</Typography>
                    <Typography color="text.secondary" sx={{ mb: 3 }}>These are not on the website. You can put them back.</Typography>
                    <Grid>
                        {removed.map((item) => (
                            <Picture key={item.key} item={item} isPainting={isPainting}>
                                <Button
                                    disabled={busy}
                                    onClick={() => saveNow({ action: 'restore', key: item.key }, `“${item.title}” is back on the website.`)}
                                >
                                    Put back
                                </Button>
                                <Button disabled={busy} color="error" onClick={() => setConfirm({ action: 'destroy', item })}>
                                    Delete forever
                                </Button>
                            </Picture>
                        ))}
                    </Grid>
                </Box>
            )}

            {form && (
                <PictureForm
                    collection={collection}
                    item={form.item}
                    onClose={() => setForm(null)}
                    onSave={async (change) => {
                        await save(change, change.action === 'add' ? `Your ${noun} is on the website.` : 'Your changes are on the website.');
                        setForm(null);
                    }}
                />
            )}

            <Dialog open={Boolean(confirm)} onClose={() => setConfirm(null)}>
                {confirm && (
                    <>
                        <DialogTitle>
                            {confirm.action === 'remove' ? `Remove “${confirm.item.title}”?` : `Delete “${confirm.item.title}” forever?`}
                        </DialogTitle>
                        <DialogContent>
                            <DialogContentText>
                                {confirm.action === 'remove'
                                    ? 'It will come off the website. You can put it back later from the bottom of this page.'
                                    : 'This cannot be undone.'}
                            </DialogContentText>
                        </DialogContent>
                        <DialogActions>
                            <Button onClick={() => setConfirm(null)}>Keep it</Button>
                            <Button
                                color="error"
                                variant="contained"
                                onClick={() => {
                                    setConfirm(null);
                                    saveNow(
                                        { action: confirm.action, key: confirm.item.key },
                                        confirm.action === 'remove' ? 'Removed from the website.' : 'Deleted.',
                                    );
                                }}
                            >
                                {confirm.action === 'remove' ? 'Remove' : 'Delete forever'}
                            </Button>
                        </DialogActions>
                    </>
                )}
            </Dialog>

            <Snackbar
                key={message?.text}
                open={Boolean(message)}
                autoHideDuration={message?.severity === 'success' ? 5000 : null}
                onClose={(event, reason) => reason !== 'clickaway' && setMessage(null)}
            >
                {message ? (
                    <Alert variant="filled" severity={message.severity} onClose={() => setMessage(null)}>{message.text}</Alert>
                ) : undefined}
            </Snackbar>
        </Container>
    );
}
