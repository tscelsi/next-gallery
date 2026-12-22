import React from 'react';
import {
    Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, FormLabel,
    InputAdornment, Radio, RadioGroup, Stack, TextField, useMediaQuery, useTheme,
} from '@mui/material';
import prepareImage from '../../lib/prepareImage';
import api from './api';

const startingDetails = (item) => ({
    title: item?.title || '',
    description: item?.description || '',
    date: item?.date || String(new Date().getFullYear()),
    paint: item?.paint || 'acrylic',
    material: item?.material || 'canvas',
    width: item?.width ?? '',
    height: item?.height ?? '',
    status: item?.forSale ? (item.sold ? 'sold' : 'for-sale') : 'not-for-sale',
    price: item?.price ?? '',
});

// Used for adding (no item) and for editing.
export default function PictureForm({ collection, item, onSave, onClose }) {
    const theme = useTheme();
    const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));
    const isPainting = collection === 'paintings';
    const noun = isPainting ? 'painting' : 'photograph';

    const [details, setDetails] = React.useState(() => startingDetails(item));
    const [picture, setPicture] = React.useState(null); // { blob, preview }
    const [uploaded, setUploaded] = React.useState(null); // kept, so a failed save does not upload twice
    const [busy, setBusy] = React.useState('');
    const [error, setError] = React.useState('');

    React.useEffect(() => () => {
        if (picture) URL.revokeObjectURL(picture.preview);
    }, [picture]);

    const field = (name, label, props = {}) => (
        <TextField
            label={label}
            value={details[name]}
            onChange={(event) => setDetails({ ...details, [name]: event.target.value })}
            fullWidth
            {...props}
        />
    );

    const choose = async (event) => {
        const file = event.target.files[0];
        event.target.value = '';
        if (!file) return;
        setError('');
        setBusy('Opening the picture…');
        try {
            const blob = await prepareImage(file);
            setPicture({ blob, preview: URL.createObjectURL(blob) });
            setUploaded(null);
        } catch (e) {
            setError(e.message);
        }
        setBusy('');
    };

    const submit = async (event) => {
        event.preventDefault();
        if (!item && !picture) {
            setError('Please choose a picture first.');
            return;
        }
        setError('');
        try {
            let image = uploaded;
            if (picture && !image) {
                setBusy('Sending the picture…');
                image = (await api('upload', picture.blob)).image;
                setUploaded(image);
            }
            setBusy('Saving…');
            await onSave({ action: item ? 'edit' : 'add', key: item?.key, image, details });
        } catch (e) {
            setError(e.message);
            setBusy('');
        }
    };

    const preview = picture?.preview || item?.src;

    return (
        <Dialog open fullWidth maxWidth="sm" fullScreen={fullScreen} aria-labelledby="picture-form-title">
            <Box component="form" onSubmit={submit} noValidate sx={{ display: 'flex', flexDirection: 'column', minHeight: 0, flex: 1 }}>
                <DialogTitle id="picture-form-title">{item ? `Change this ${noun}` : `Add a ${noun}`}</DialogTitle>
                <DialogContent>
                    <Stack spacing={3} sx={{ pt: 1 }}>
                        {preview && (
                            <Box
                                component="img"
                                src={preview}
                                alt="The picture you chose"
                                sx={{ maxHeight: 280, maxWidth: '100%', objectFit: 'contain', alignSelf: 'center' }}
                            />
                        )}
                        <Button component="label" variant={preview ? 'outlined' : 'contained'} size="large" disabled={Boolean(busy)}>
                            {preview ? 'Choose a different picture' : 'Choose a picture'}
                            <input type="file" accept="image/*" hidden onChange={choose} />
                        </Button>
                        {field('title', isPainting ? 'Title' : 'Name, such as the bird or place')}
                        {field('description', 'Description (you can leave this empty)', { multiline: true, minRows: 3 })}
                        {isPainting && (
                            <>
                                {field('date', 'Year painted', { inputProps: { inputMode: 'numeric' } })}
                                <Stack direction="row" spacing={2}>
                                    {field('paint', 'Paint')}
                                    {field('material', 'Painted on')}
                                </Stack>
                                <Stack direction="row" spacing={2}>
                                    {['width', 'height'].map((side) => (
                                        <React.Fragment key={side}>
                                            {field(side, side === 'width' ? 'Width' : 'Height', {
                                                inputProps: { inputMode: 'decimal' },
                                                InputProps: { endAdornment: <InputAdornment position="end">cm</InputAdornment> },
                                            })}
                                        </React.Fragment>
                                    ))}
                                </Stack>
                                <Box>
                                    <FormLabel id="sale-status">Is it for sale?</FormLabel>
                                    <RadioGroup
                                        aria-labelledby="sale-status"
                                        value={details.status}
                                        onChange={(event) => setDetails({ ...details, status: event.target.value })}
                                    >
                                        <FormControlLabel value="not-for-sale" control={<Radio />} label="Not for sale" />
                                        <FormControlLabel value="for-sale" control={<Radio />} label="For sale" />
                                        <FormControlLabel value="sold" control={<Radio />} label="Sold" />
                                    </RadioGroup>
                                </Box>
                                {details.status === 'for-sale' && field('price', 'Price', {
                                    inputProps: { inputMode: 'decimal' },
                                    InputProps: { startAdornment: <InputAdornment position="start">$</InputAdornment> },
                                })}
                            </>
                        )}
                    </Stack>
                </DialogContent>
                {error && <Alert severity="error" sx={{ mx: 3, mt: 1 }}>{error}</Alert>}
                <DialogActions sx={{ p: 3 }}>
                    <Button size="large" onClick={onClose} disabled={Boolean(busy)}>Cancel</Button>
                    <Button size="large" type="submit" variant="contained" disabled={Boolean(busy)}>
                        {busy || (item ? 'Save changes' : 'Add to the website')}
                    </Button>
                </DialogActions>
            </Box>
        </Dialog>
    );
}
