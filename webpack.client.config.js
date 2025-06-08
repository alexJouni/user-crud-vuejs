const { merge } = require('webpack-merge');
const baseConfig = require('./webpack.base.config.js');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const path = require('path');
const webpack = require('webpack');

module.exports = merge(baseConfig, {
    entry: './src/entry-client.js',
    output: {
        path: path.resolve(__dirname, 'dist/client'),
        filename: 'bundle.[contenthash].js',
        publicPath: '/',
        clean: true,
    },
    plugins: [
        new HtmlWebpackPlugin({
            template: 'index.html',
            filename: 'index.html'
        }),
        new webpack.DefinePlugin({
            'import.meta.env.SSR': false,
            '__VUE_OPTIONS_API__': JSON.stringify(true),
            '__VUE_PROD_DEVTOOLS__': JSON.stringify(false),
            '__VUE_PROD_HYDRATION_MISMATCH_DETAILS__': JSON.stringify(false)
        })
    ],
    devServer: { // From original webpack.config.js
        static: {
             directory: path.join(__dirname, 'src'),
        },
        hot: true,
        port: 8080,
        historyApiFallback: true,
    },
    optimization: {
        splitChunks: {
            chunks: 'all',
        },
    },
});
