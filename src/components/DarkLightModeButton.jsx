import React from 'react'
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import { useTheme } from "@mui/material/styles";
import { ColourModeContext } from './Theme';
import styles from './Layout.module.css';

export default function DarkLightModeButton() {
    const dark = useTheme().palette.mode === "dark";
    const { toggleColorMode } = React.useContext(ColourModeContext)
    return (
        <button
            type="button"
            className={styles.toggle}
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            onClick={toggleColorMode}
        >
            {dark ? <LightModeOutlinedIcon /> : <DarkModeOutlinedIcon />}
        </button>
    )
}
