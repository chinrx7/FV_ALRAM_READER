const path = require('path');

module.exports = {
    target: 'node',
    entry: {
        app: './app.js',
        service: './service.js'
    },
    output: {
        path: path.resolve(__dirname, 'dist'),
        filename: '[name].pack.js',
    },
    mode: 'production', // or 'development'
    module: {
        rules: [
            {
                test: /\.js$/,
                exclude: /node_modules/,
                use: {
                    loader: 'babel-loader', // Optional if using Babel
                },
            },
        ],
    },
};
