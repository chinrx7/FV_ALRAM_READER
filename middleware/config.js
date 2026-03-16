const fs = require('fs');
const cfg = JSON.parse(fs.readFileSync('./config/config.json'));

//console.log(cfg)

module.exports.config = cfg;