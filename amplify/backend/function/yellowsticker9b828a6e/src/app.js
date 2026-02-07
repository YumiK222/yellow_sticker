const AWS = require('aws-sdk');
// ★ ここでリージョンを明示的に指定するのがコツです
const docClient = new AWS.DynamoDB.DocumentClient({ region: 'ap-northeast-1' });
const express = require('express');
const bodyParser = require('body-parser');
const awsServerlessExpressMiddleware = require('aws-serverless-express/middleware');

const app = express();
app.use(bodyParser.json());
app.use(awsServerlessExpressMiddleware.eventContext());

// ★ 環境変数から取得。もし空なら直接指定した名前を使います
const tableName = process.env.STORAGE_STICKERTABLE_NAME || "StickerTable-dev"; 

app.post('/items', async (req, res) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");

  const { userName, stickerStatus } = req.body;
  
  // バリデーション：データが空でないかチェック
  if (!userName || !stickerStatus) {
    return res.status(400).json({ error: "Name or Stickers are missing" });
  }

  const params = {
    TableName: tableName,
    Item: {
      userName: userName,
      stickerStatus: stickerStatus,
      updatedAt: new Date().toISOString()
    }
  };

  try {
    await docClient.put(params).promise();
    res.json({ success: '保存に成功しました！', userName });
  } catch (err) {
    // ★ エラー内容を詳しくログに出すようにします
    console.error("DynamoDB Error:", err);
    res.status(500).json({ error: err.message });
  }
});

// GETメソッドも同様に修正
app.get('/items/:userName', async (req, res) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
  
  const params = {
    TableName: tableName,
    Key: { userName: req.params.userName }
  };
  try {
    const data = await docClient.get(params).promise();
    res.json(data.Item || { stickerStatus: "[]" });
  } catch (err) {
    console.error("DynamoDB Get Error:", err);
    res.status(500).json({ error: err.message });
  }
});

app.listen(3000, () => {
  console.log("App started");
});

module.exports = app;