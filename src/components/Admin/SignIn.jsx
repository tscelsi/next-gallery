import React from 'react';
import { Alert, Button, Container, Stack, TextField, Typography } from '@mui/material';
import api from './api';

export default function SignIn({ setupSteps }) {
    const [password, setPassword] = React.useState('');
    const [error, setError] = React.useState('');
    const [busy, setBusy] = React.useState(false);

    const submit = async (event) => {
        event.preventDefault();
        setBusy(true);
        setError('');
        try {
            await api('login', { password });
            window.location.reload();
        } catch (e) {
            setError(e.message);
            setBusy(false);
        }
    };

    return (
        <Container maxWidth="xs" sx={{ py: 10 }}>
            <Typography variant="h4" component="h1" gutterBottom>Alison&apos;s gallery</Typography>
            {setupSteps.length > 0 ? (
                <>
                    <Typography>This page is not switched on yet. Still to do in Vercel, followed by a redeploy:</Typography>
                    <ul>{setupSteps.map((step) => <li key={step}>{step}</li>)}</ul>
                </>
            ) : (
                <Stack component="form" onSubmit={submit} spacing={3}>
                    <Typography>Sign in to add and change your pictures.</Typography>
                    {/* Lets password managers save the password against a name. */}
                    <input type="text" name="username" autoComplete="username" value="alison" readOnly hidden />
                    <TextField
                        label="Password"
                        type="password"
                        name="password"
                        autoComplete="current-password"
                        autoFocus
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                    />
                    {error && <Alert severity="error">{error}</Alert>}
                    <Button type="submit" variant="contained" size="large" disabled={busy || !password}>
                        {busy ? 'Signing in…' : 'Sign in'}
                    </Button>
                </Stack>
            )}
        </Container>
    );
}
