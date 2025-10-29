import { Typography, Button } from '@mui/material'
import { useSelector } from 'react-redux'
import { useTheme } from '@mui/material/styles'

// ==============================|| LOGO ||============================== //

const Logo = () => {
    const customization = useSelector((state) => state.customization)
    const theme = useTheme()

    return (
        <div style={{ alignItems: 'center', display: 'flex', flexDirection: 'row', marginLeft: '10px' }}>
            <Button
                variant='contained'
                sx={{
                    borderRadius: 2,
                    height: 40,
                    px: 2,
                    width: '250px',
                    maxWidth: '250px',
                    py: 1,
                    mr: 2, // Added right margin for spacing
                    textTransform: 'none',
                    fontWeight: 700,
                    fontSize: '1rem',
                    letterSpacing: '0.01em',
                    background: customization.isDarkMode 
                        ? `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`
                        : `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
                    color: 'white',
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                    transition: 'all 0.2s ease-in-out',
                    '&:hover': {
                        background: customization.isDarkMode 
                            ? `linear-gradient(135deg, ${theme.palette.primary.dark}, ${theme.palette.primary.main})`
                            : `linear-gradient(135deg, ${theme.palette.primary.dark}, ${theme.palette.primary.main})`,
                        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.2)',
                        transform: 'translateY(-1px)'
                    }
                }}
                disableRipple
            >
                <Typography 
                    variant="h6" 
                    sx={{ 
                        fontWeight: 700,
                        color: 'white',
                        fontSize: '1rem',
                        letterSpacing: '0.01em'
                    }}
                >
                    Agentic AI Platform
                </Typography>
            </Button>
        </div>
    )
}

export default Logo

