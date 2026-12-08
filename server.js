// Punto de entrada para Vercel: Vercel busca un server.js en la raíz que use Express.
// La aplicación real está en backend/server.js (en tu PC sigues usando npm start).
import express from 'express';
import app from './backend/server.js';

export default app;