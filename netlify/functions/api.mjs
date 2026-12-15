import serverless from 'serverless-http';
import app from '../../server/app.js';
import { connectDB } from '../../server/config/db.js';

const serverlessHandler = serverless(app, {
  binary: ['application/pdf', 'image/*']
});

export const handler = async (event, context) => {
  // Reuse warm DB connection if a remote MONGODB_URI is configured
  context.callbackWaitsForEmptyEventLoop = false;
  await connectDB();
  return serverlessHandler(event, context);
};
