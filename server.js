const fs = require('fs');
const path = require('path');
const express = require('express');

// We will build the server bundle into dist/server/server-bundle.mjs
const serverBundlePath = path.resolve(__dirname, 'dist/server/server-bundle.mjs');

async function createServer() {
    // Mock localStorage for server-side rendering environment
    if (typeof global.localStorage === 'undefined') {
        global.localStorage = {
            getItem: function (key) {
                return this[key] || null;
            },
            setItem: function (key, value) {
                this[key] = value.toString();
            },
            removeItem: function (key) {
                delete this[key];
            },
            clear: function () {
                for (var key in this) {
                    if (this.hasOwnProperty(key) && key !== 'getItem' && key !== 'setItem' && key !== 'removeItem' && key !== 'clear') {
                        delete this[key];
                    }
                }
            }
        };
        console.log('[Server] Mock localStorage created.');
    }

    const app = express();

    // Serve static assets from dist/client
    // The 'index: false' option prevents express.static from serving index.html on its own for directory requests.
    app.use(express.static(path.resolve(__dirname, 'dist/client'), { index: false }));

    // Dynamically import the server bundle.
    // This allows the server to be started even if the bundle isn't immediately available,
    // though requests will fail until it is. For a robust dev setup,
    // you might integrate this with webpack dev middleware.
    let render;
    try {
        ({ render } = await import(`file://${serverBundlePath}`));
    } catch (e) {
        console.error('Failed to load server bundle. Make sure to build the project first.', e);
        // Keep the server running, or exit, depending on desired behavior
    }


    // Main SSR handler for all GET requests
    app.get('*', async (req, res) => {
        console.log(`[Server] Received request for URL: ${req.originalUrl}`);
        if (!render) {
            console.error('[Server] Render function not available.');
            res.status(500).send('Server bundle not loaded. Please build the project and restart the server.');
            return;
        }

        try {
            const url = req.originalUrl;
            console.log(`[Server] Processing SSR for URL: ${url}`);

            // 1. Read the HTML template (output by client build)
            const templatePath = path.resolve(__dirname, 'dist/client/index.html');
            let template;
            console.log(`[Server] Reading template from: ${templatePath}`);
            try {
                template = fs.readFileSync(templatePath, 'utf-8');
                console.log('--- SSR Template Content (dist/client/index.html) ---:', template);
            } catch (e) {
                console.error('[Server] Failed to read template. Did client build run?', e);
                res.status(500).send('Server error: Could not read template.');
                return;
            }

            // 2. Render the app to HTML
            // The context object can be used to pass request-specific data to your Vue app if needed
            const context = {};
            console.log('[Server] Calling render function...');
            const appHtml = await render(url, context);
            console.log('--- SSR appHtml ---:', appHtml);

            // 3. Inject the app-rendered HTML into the template
            // Ensure your template (dist/client/index.html) has <!--vue-ssr-outlet-->
            console.log('[Server] Replacing vue-ssr-outlet...');
            const html = template.replace(`<!--vue-ssr-outlet-->`, appHtml);
            console.log('[Server] HTML replaced.');

            // 4. Send the rendered HTML to the client
            console.log('[Server] Sending HTML response.');
            res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
            console.log('[Server] Response sent.');
        } catch (e) {
            console.error('Error from server bundle render function:', e);
            // If an error is caught, log it and send a 500 response.
            console.error(`[Server] SSR Error processing ${req.originalUrl}:`, e);
            res.status(500).send('Internal Server Error during SSR');
        }
    });

    const port = process.env.PORT || 3000;
    app.listen(port, () => {
        console.log(`Node.js SSR server listening on http://localhost:${port}`);
    });
}

createServer().catch(err => {
    console.error("Failed to start server:", err);
});
