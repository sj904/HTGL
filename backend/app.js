const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

const db = require('./models');
const routes = require('./routes');

app.use('/api', routes);

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/', (req, res) => {
  res.json({ 
    message: '合同管理系统API服务',
    version: '1.0.0',
    endpoints: {
      contracts: '/api/contracts',
      templates: '/api/templates',
      approvals: '/api/approvals',
      performances: '/api/performances',
      archives: '/api/archives'
    }
  });
});

db.sequelize.sync({ force: false }).then(() => {
  console.log('数据库连接成功');
  app.listen(PORT, () => {
    console.log(`服务器运行在端口 ${PORT}`);
  });
}).catch(err => {
  console.error('数据库连接失败:', err);
});

module.exports = app;
