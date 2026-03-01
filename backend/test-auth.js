const axios = require('axios');
axios.post('http://localhost:5005/api/auth/donor/otp/verify', { contact: 'testuser', otp: '0000' })
  .then(res => console.log(JSON.stringify(res.data, null, 2)))
  .catch(err => console.error(err.response ? err.response.data : err.message));
