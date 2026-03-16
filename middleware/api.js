const axios = require('axios');
const cfg = require('./config');
const log = require('./log');
const { format } = require('date-fns');

const config = cfg.config;

let token = null;

const api = axios.create({
    baseURL: config.apis.url
});

api.interceptors.request.use(config => {
    if (token) {
        config.headers.Authorization = token;
    }
    return config;
});

api.interceptors.response.use(
    response => response,
    async error => {
        console.log(error)
        if (error.response && error.response.status === 400) {
            log.loginfo("🔄 Token expired, fetching new one...");
            await getToken();

            error.config.headers.Authorization = token;
            return api.request(error.config);
        }
        return Promise.reject(error);
    }
)


getToken = async () => {
    const data = { username: "sat", password: "1234" }
    await axios.post(`${config.apis.url}/authen`, data, {
        headers: { 'Content-Type': 'application/json' }
    })
        .then(response => token = `${response.data.Access.Token}`)
        .catch(error => logger.loginfo(`Fleet api autenication error ${error}`));

}


module.exports.updateValue = async (Lists) => {
    const realtimeReqs = tranformRequest(Lists);
    const hisReqs = tranHisRequest(Lists);

    await api.post('/updaterealtime', realtimeReqs)
        .then(res => {
            log.loginfo(res.data);
        })
        .catch(err => {
            log.debuglog(`update realtime error : ${err}`)
        })

        
    await api.post('/inserthis', hisReqs)
        .then(res => {
            log.loginfo(res.data);
        })
        .catch(err => {
            log.debuglog(`update history error : ${err}`)
        })
}

tranformRequest = (data) => {
    const tranform = [];
    const tmp = format(new Date(), "yyyy-MM-dd'T'HH:mm:ss");
    data.forEach((d) => {
        const name = `${config.apis.prefix}-${d.name}-ALIVE`
        tranform.push({ Name: name, Value: d.value, Unit: "-", TimeStamp: tmp })
    });

    return tranform;
}

tranHisRequest = (data) => {
    const tranform = [];
    const tmp = format(new Date(), "yyyy-MM-dd'T'HH:mm:ss");
    data.forEach((d) => {
        const name = `${config.apis.prefix}-${d.name}-ALIVE`
        tranform.push({
            Name: name,
            Records:[
                {
                    Value: d.value,
                    TimeStamp : tmp
                }
            ]
        })
    });

    return tranform;
}