import dotenv from 'dotenv';
import { createApp } from './app';
import { initDatabase } from './db/database';

dotenv.config();

const PORT = process.env.PORT || 3001;

initDatabase();
const app = createApp();

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
