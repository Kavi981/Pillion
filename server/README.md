# Pillion backend

Run `npm run server` to start the API on the configured port.

## Structure

- `index.ts`: starts the HTTP server.
- `app.ts`: creates the Express application and mounts routes.
- `config/env.ts`: loads backend environment variables.
- `routes/`: maps URLs to controllers.
- `controllers/`: validates requests and formats responses.
- `services/googleMapsService.ts`: calls Google Directions API using the server-only key.
- `services/liveLocationService.ts`: stores the latest in-memory trip location.
- `types/api.ts`: shared backend request and response types.

Required environment variable:

- `GOOGLE_MAPS_SERVER_KEY`: server-restricted Google key with Directions API enabled.

The browser uses the backend for route data and live location updates. Never expose the server key through `VITE_` variables.
