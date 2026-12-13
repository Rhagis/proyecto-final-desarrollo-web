import express from 'express';
import mangasRoutes from './routes/manga.routes.js';
import usersRoutes from './routes/users.routes.js';
import mangaListRoutes from './routes/mangaList.routes.js';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import animeRoutes from './routes/anime.routes.js';
import animeListRoutes from './routes/animeList.routes.js';
import homeRoutes from './routes/home.routes.js';
import conectarDB from './config/db.js';
const app = express();

app.use(express.json());
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true
}));
app.use(cookieParser());
if(process.env.VERCEL === '1') {
    app.use(async (req, res, next) => {
        try {
            await conectarDB();
            next();
        } catch (error) {
            console.error(error.message);
            res.status(503).json({ error: "Servicio no disponible" });
        }
    });
}
app.use("/users", usersRoutes);
app.use("/manga-list", mangaListRoutes);
app.use("/mangas", mangasRoutes);
app.use("/anime", animeRoutes);
app.use("/anime-list", animeListRoutes);
app.use("/home", homeRoutes);

app.get("/", (req, res) => {
    res.send("API funcionando");
});

export default app