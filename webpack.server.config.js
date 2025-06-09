const { merge } = require('webpack-merge');
const baseConfig = require('./webpack.base.config.js');
const nodeExternals = require('webpack-node-externals');
const path = require('path');
const webpack = require('webpack');

module.exports = merge(baseConfig, {
    entry: './src/entry-server.js',
    target: 'node',
    externals: [nodeExternals({
        importType: 'module'
    })],
    experiments: { outputModule: true },
    output: {
        path: path.resolve(__dirname, 'dist/server'),
        filename: 'server-bundle.mjs',
        library: { type: 'module' },
        clean: true,
    },
    plugins: [
        new webpack.DefinePlugin({
            'import.meta.env.SSR': true,
            '__VUE_OPTIONS_API__': JSON.stringify(true),
            '__VUE_PROD_DEVTOOLS__': JSON.stringify(false),
            '__VUE_PROD_HYDRATION_MISMATCH_DETAILS__': JSON.stringify(false)
        })
    ],
    devtool: process.env.NODE_ENV === 'development' ? 'source-map' : false,
});
