import { config } from 'dotenv';
import path from 'path';

// Load environment variables for tests
config({ path: path.resolve(__dirname, '../.env.dev') });

// Set NODE_ENV to test for Jest
process.env['NODE_ENV'] = 'test';
