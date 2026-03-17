const modbus = require('jsmodbus');
const net = require('net');
const cfg = require('./config');
const log = require('./log');
const api = require('./api');

module.exports.writeModbus = async () => {
    return new Promise((resolve, reject) => {
        const wAddr = cfg.config.writeAddr.filter(a => a.enable === true);

        const socket1 = new net.Socket();

        if (wAddr.length > 0) {
            const client = new modbus.client.TCP(socket1, cfg.config.mbwid);

            socket1.connect({ host: cfg.config.mbwip, port: cfg.config.mbwport });

            socket1.on('connect', async () => {
                try {
                    for (const addr of wAddr) {
                        let writeaddr = addr.mbaddr;
                        if (cfg.config.zeroaddr === true) {
                            writeaddr = writeaddr - 1;
                        }
                        try {
                            await client.writeSingleRegister(writeaddr, addr.Val);
                            log.loginfo(`Write success address: ${writeaddr} value: ${addr.Val}`);
                        }
                        catch (err) {
                            log.debuglog(`Write modbus error at address:${writeaddr} ${err}`);
                        }
                    }
                }
                catch (err) {
                    reject(err);
                }
                finally {
                    socket1.end();
                    resolve();
                }
            })
        }

    });
}

module.exports.readModbus = async () => {
    return new Promise((resolve, reject) => {
        const rAddr = cfg.config.readAddr.filter(a => a.enable === true);

        if (rAddr.length > 0) {
            const socket = new net.Socket();
            const client = new modbus.client.TCP(socket, cfg.config.mbrid);

            socket.connect({ host: cfg.config.mbrip, port: cfg.config.mbrport });

            socket.on('connect', async () => {

                const readVals = [];
                try {
                    for await (const addr of rAddr) {
                        let readAddr = addr.mbaddr;
                        if (cfg.config.zeroaddr === true) {
                            readAddr = readAddr - 1;
                        }
                        try {
                            await client.readHoldingRegisters(readAddr, 1)
                                .then((resp) => {
                                    const res = { Name: addr.name, Value: resp.response.body.valuesAsArray };
                                    //console.log(res);
                                    readVals.push(res)
                                })
                        }
                        catch (err) {
                            log.debuglog(`Read modbus error at address:${readAddr} ${err}`);
                        }
                    }
                }
                catch (err) {
                    reject(err);
                }
                finally{
                    socket.end();
                    resolve();
                }
                //console.log(readVals)
                api.updateValue(readVals);
            })
        }
    });
}