require('dotenv').config();
const express = require('express');
const { ApolloServer } = require('apollo-server-express');
const http = require('http');
const mongoose = require('mongoose');
const cors = require('cors');

const typeDefs = require('./graphql/typeDefs');
const resolvers = require('./graphql/resolvers');
const { getUserFromToken } = require('./utils/auth');

const PORT = process.env.PORT || 4000;
const MONGO_URI = process.env.MONGO_URI

async function start() {
  const app = express();
  
  // Configure CORS with specific options
  app.use(cors({
    origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
    credentials: true,
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  }));
  
  // Body parser middleware with specific configuration
  app.use(express.json({
    verify: (req, res, buf) => {
      try {
        JSON.parse(buf);
      } catch(e) {
        res.status(400).json({ error: 'Invalid JSON' });
        throw new Error('Invalid JSON');
      }
    }
  }));
  
  // Additional middleware for parsing URL-encoded bodies
  app.use(express.urlencoded({ 
    extended: true,
    limit: '10mb'
  }));

  const server = new ApolloServer({
    typeDefs,
    resolvers,
    context: async ({ req }) => {
      console.log('Request Headers:', req.headers);
      console.log('Request Body:', req.body);
      const token = req.headers.authorization?.split('Bearer ')[1] || '';
      const user = await getUserFromToken(token);
      return { user };
    },
    formatError: (err) => {
      console.error('GraphQL Error:', {
        message: err.message,
        path: err.path,
        extensions: err.extensions,
        originalError: err.originalError,
        locations: err.locations
      });
      return err;
    },
    plugins: [
      {
        async requestDidStart({ request, context }) {
          console.log('GraphQL Request:', {
            query: request.query,
            variables: request.variables,
            operationName: request.operationName
          });
          return {
            async willSendResponse({ response }) {
              console.log('GraphQL Response:', {
                data: response.data,
                errors: response.errors
              });
            },
            async didEncounterErrors({ errors }) {
              console.error('GraphQL Errors:', errors);
            }
          };
        }
      }
    ]
  });

  await server.start();
  
  // Add error handling middleware before Apollo
  app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
      return res.status(400).json({ error: 'Invalid JSON' });
    }
    next();
  });

  server.applyMiddleware({ 
    app, 
    path: '/graphql',
    cors: false, // Disable Apollo Server's CORS since we're using Express CORS
    bodyParserConfig: false // Disable Apollo's body parser since we're using Express body-parser
  });

  app.get('/', (req, res) => res.send('Event Management GraphQL Server'));

  const httpServer = http.createServer(app);

  mongoose.connect(MONGO_URI)
    .then(() => {
      httpServer.listen(PORT, () => {
        console.log(`Server ready at http://localhost:${PORT}${server.graphqlPath}`);
      });
    })
    .catch(err => {
      console.error('Failed to connect to MongoDB', err);
      process.exit(1);
    });
}

start();
