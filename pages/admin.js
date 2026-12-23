import Head from 'next/head';
import Box from '@mui/material/Box';
import CssBaseline from '@mui/material/CssBaseline';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import Gallery from '../src/components/Admin/Gallery';
import SignIn from '../src/components/Admin/SignIn';
import { hasPassword, isPasswordReady, isSignedIn, MIN_PASSWORD_LENGTH } from '../src/lib/adminAuth';
import { getGallery } from '../src/lib/gallery';
import { isStorageReady } from '../src/lib/storage';

const theme = createTheme({
    palette: { primary: { main: '#3A444E' }, background: { default: '#F8F7F8' } },
    typography: { fontFamily: 'Roboto, Helvetica, Arial, sans-serif', fontSize: 16, button: { textTransform: 'none' } },
});

// Says what is still to do in Vercel, never any values.
const getSetupSteps = () => [
    !isStorageReady() && 'Connect a public Blob store (BLOB_STORE_ID is missing).',
    !hasPassword() && 'Add ADMIN_PASSWORD.',
    hasPassword() && !isPasswordReady() && `Make ADMIN_PASSWORD at least ${MIN_PASSWORD_LENGTH} characters long.`,
].filter(Boolean);

export async function getServerSideProps({ req, res }) {
    res.setHeader('Cache-Control', 'no-store');
    const setupSteps = getSetupSteps();
    if (setupSteps.length > 0 || !isSignedIn(req)) return { props: { setupSteps, gallery: null } };
    return { props: { setupSteps, gallery: await getGallery() } };
}

export default function Admin({ setupSteps, gallery }) {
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
                {gallery ? <Gallery initialGallery={gallery} /> : <SignIn setupSteps={setupSteps} />}
            </Box>
        </ThemeProvider>
    );
}
