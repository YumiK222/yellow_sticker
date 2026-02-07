import { useState } from 'react'
import './App.css'
import { post, get } from 'aws-amplify/api';

const API_URL = "https://uxjqh24an7.execute-api.ap-northeast-1.amazonaws.com/dev/items";

function App() {
  // ★ 1. シールの状態を管理する変数を用意する（初期値はすべて「グレー」）
  const [stickers, setStickers] = useState(Array(30).fill('gray'));

  // ★名前を管理する変数を追加（初期値は空）
  const [userName, setUserName] = useState('');

  // シールをクリックしたときに色を切り替える関数
  const toggleSticker = (index) => {
    const newStickers = [...stickers];
    newStickers[index] = newStickers[index] === 'yellow' ? 'gray' : 'yellow';
    setStickers(newStickers);
  };

  // 保存する関数
const saveStatus = async () => {
    // 名前が空の場合は保存しないようにガードをかける
    if (!userName) {
      alert('Enter your name.');
      return;
    }

    try {
      const restOperation = post({
        apiName: 'yellowstickerAPI',
        path: '/items',
        options: {
          body: {
            userName: userName, // ★入力された名前を使用
            stickerStatus: JSON.stringify(stickers) 
          }
        }
      });
      await restOperation.response;
      alert(`saved ${userName}'s data.`);
    } catch (e) {
      console.error('保存エラー:', e);
    }
  };

  const loadStatus = async () => {
  if (!userName) {
    alert("Please enter a name to load data.");
    return;
  }

  try {
    // GETリクエストを送ります。URLの末尾に名前をくっつけるのがポイントです
    const response = await fetch(`${API_URL}/${userName}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });

    const data = await response.json();

    if (data.stickerStatus) {
      // 文字列として保存されているJSONを、JavaScriptの配列に戻して画面に反映！
      const savedStickers = JSON.parse(data.stickerStatus);
      setStickers(savedStickers);
      alert(`loaded ${userName}'s data. `);
    } else {
      alert("there is no data for this user.");
    }
  } catch (err) {
    console.error("読み込みエラー:", err);
    alert("読み込みに失敗しました。");
  }
};

return (
    <div className="container">
      {/* 入力エリア */}
      <div className="input-section">
        {/* 上段：名前ラベルと入力欄 */}
        <div className="input-group">
          <input 
            type="text" 
            className="name-input" 
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            placeholder="Your Name"
          />
        </div>

        {/* 下段：ボタン2つ */}
        <div className="button-group">
          <button className="buttonclass" onClick={saveStatus}>Send</button>
          <button className="buttonclass" onClick={loadStatus}>Load</button>
        </div>
      </div>
      {/* シールエリア */}
      <div className="sticker-grid sticker-board">
        {stickers.map((color, index) => (
          <div 
            key={index} 
            className={`sticker ${color}`} 
            onClick={() => toggleSticker(index)}
          ></div>
        ))}
      </div>
    </div>
  )
}

export default App
