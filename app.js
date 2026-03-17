const schedule = require('node-schedule');
const log = require('./middleware/log');
const cfg = require('./middleware/config');
const mb = require('./middleware/modbus');

log.debuglog(`app start at: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`);

schedule.scheduleJob('*/30 * * * * *', () => {
    //log.loginfo('app write heart beat!')
    mb.writeModbus();
})

schedule.scheduleJob(`*/${cfg.config.interval} * * * * `, () => {
    log.loginfo(`app tick: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`);
    mb.readModbus();
})