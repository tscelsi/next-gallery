import Head from 'next/head';
import Box from '@mui/material/Box';
import CssBaseline from '@mui/material/CssBaseline';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import Gallery from '../src/components/Admin/Gallery';
import SignIn from '../src/components/Admin/SignIn';
import { isPasswordReady, isSignedIn } from '../src/lib/adminAuth';
import { getGallery } from '../src/lib/gallery';
import { isStorageReady } from '../src/lib/storage';

const theme = createTheme({
    palette: { primary: { main: '#3A444E' }, background: { default: '#F8F7F8' } },
    typography: { fontFamily: 'Roboto, Helvetica, Arial, sans-serif', fontSize: 16, button: { textTransform: 'none' } },
});

export async function getServerSideProps({ req, res }) {
    res.setHeader('Cache-Control', 'no-store');
    if (!isPasswordReady() || !isStorageReady()) return { props: { ready: false } };
    if (!isSignedIn(req)) return { props: { ready: true, gallery: null } };
    return { props: { ready: true, gallery: await getGallery() } };
}

export default function Admin({ ready, gallery }) {
    return (
        <ThemeProvider theme={theme}>
            <Head>
                <title>Alison&apos;s gallery: add and change pictures</title>
                <meta name="viewport" content="initial-scale=1, width=device-width" />
                <meta name="robots" content="noindex" />
            </Head>
            <CssBaseline />
            {/* Always light, whatever mode the public site is in. */}
            <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', color: 'text.primary', colorScheme: 'light', fontFamily: theme.typography.fontFamily }}>
                {gallery ? <Gallery initialGallery={gallery} /> : <SignIn ready={ready} />}
            </Box>
        </ThemeProvider>
    );
}
