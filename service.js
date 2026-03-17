const Service = require('node-windows').Service;
const path = require('path');

const svc = new Service({
    name: 'FV Alarm Reader',
    description: 'Fleet Visual Alarm reader',
    script: path.join(__dirname, './app.pack.js')
});

svc.on('install', ()=> {
    svc.start();
});

svc.install();