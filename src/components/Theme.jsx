import React from 'react'
import { createTheme, ThemeProvider } from "@mui/material/styles";
import getDesignTokens from '../theme';

export const ColourModeContext = React.createContext({ toggleColorMode: () => { } });

const STORAGE_KEY = "colour-mode";

// Runs in _document before first paint, so the page never flashes the wrong colours.
export const colourModeScript = `(function(){var m;try{m=localStorage.getItem("${STORAGE_KEY}")}catch(e){}
if(m!=="dark"&&m!=="light")m=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";
document.documentElement.dataset.theme=m})()`;

export default function Theme({ children }) {
    const [mode, setMode] = React.useState('light');

    // The server can't know the visitor's mode, so pick up what colourModeScript chose.
    React.useEffect(() => {
        setMode(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
    }, []);

    const colourMode = React.useMemo(
        () => ({
            toggleColorMode: () => {
                const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
                document.documentElement.dataset.theme = next;
                try {
                    localStorage.setItem(STORAGE_KEY, next);
                } catch (e) {
                    // Storage is blocked: the choice just won't be remembered.
                }
                setMode(next);
            },
        }),
        [],
    );
    const theme = React.useMemo(() => createTheme(getDesignTokens(mode)), [mode]);
    return (
        <ColourModeContext.Provider value={colourMode}>
            <ThemeProvider theme={theme}>
                {children}
            </ThemeProvider>
        </ColourModeContext.Provider>
    )
}
