import { Box, Container, CssBaseline, Typography } from "@mui/material";

const Home = () => {
    return (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            minHeight: '50vh',
          }}
        >
          <CssBaseline />
          <Container component="main" sx={{ mt: 8, mb: 2 }} maxWidth="sm">
            <Typography variant="h2" component="h1" gutterBottom>
              MR3 BackOffice
            </Typography>
            <Typography variant="h5" component="h2" gutterBottom>
              Bem vindo ao sistema interno da MR3 Licitações.
            </Typography>
          </Container>
        </Box>
      );
}

export default Home; 