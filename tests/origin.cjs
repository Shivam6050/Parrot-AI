'use strict';
const port=Number(process.env.PARROT_TEST_PORT||4346);
if(!Number.isInteger(port)||port<1||port>65535)throw Error('Invalid local test port');
module.exports='http://127.0.0.1:'+port;
