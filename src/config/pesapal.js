// const dotenv = require('dotenv');
// dotenv.config();

// module.exports = {
//     consumerKey: process.env.PESAPAL_CONSUMER_KEY,
//     consumerSecret: process.env.PESAPAL_CONSUMER_SECRET,
//     environment: process.env.PESAPAL_ENVIRONMENT || 'sandbox',
//     ipnUrl: process.env.PESAPAL_IPN_URL,
//     callbackUrl: process.env.PESAPAL_CALLBACK_URL,
//     currency: process.env.PESAPAL_CURRENCY || 'USD',
// };


const dotenv = require('dotenv');
dotenv.config();

module.exports = {
    consumerKey: process.env.PESAPAL_CONSUMER_KEY,
    consumerSecret: process.env.PESAPAL_CONSUMER_SECRET,
    environment: process.env.PESAPAL_ENVIRONMENT || 'sandbox',
    ipnUrl: process.env.PESAPAL_IPN_URL || 'http://192.168.43.151:5000/api/payments/ipn',
    callbackUrl: process.env.PESAPAL_CALLBACK_URL || 'http://192.168.43.151:5000/api/payments/callback',
    currency: process.env.PESAPAL_CURRENCY || 'USD',
};