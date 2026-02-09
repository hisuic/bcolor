document.addEventListener('DOMContentLoaded', () => {
  const pickColorBtn = document.getElementById('pickColor');
  const resultDiv = document.getElementById('result');
  const colorPreview = document.getElementById('colorPreview');
  const hexValue = document.getElementById('hexValue');
  const rgbValue = document.getElementById('rgbValue');
  const hslValue = document.getElementById('hslValue');
  const historyList = document.getElementById('historyList');
  const messageEl = document.getElementById('message');

  // 履歴を読み込む
  loadHistory();

  // カラーピッカーボタン
  pickColorBtn.addEventListener('click', async () => {
    try {
      // EyeDropper APIをチェック
      if (!window.EyeDropper) {
        showMessage('このブラウザはEyeDropper APIに対応していません', 'error');
        return;
      }

      const eyeDropper = new EyeDropper();
      showMessage('画面上の色を選択してください...', 'info');
      
      const result = await eyeDropper.open();
      const hexColor = result.sRGBHex;
      
      displayColor(hexColor);
      addToHistory(hexColor);
      showMessage('色を取得しました！', 'success');
      
    } catch (err) {
      if (err.name === 'AbortError') {
        showMessage('色の選択がキャンセルされました', 'info');
      } else {
        showMessage('エラー: ' + err.message, 'error');
      }
    }
  });

  // コピーボタン
  document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const targetId = btn.dataset.target;
      const input = document.getElementById(targetId);
      
      try {
        await navigator.clipboard.writeText(input.value);
        btn.textContent = '✓';
        btn.classList.add('copied');
        showMessage('コピーしました: ' + input.value, 'success');
        
        setTimeout(() => {
          btn.textContent = '📋';
          btn.classList.remove('copied');
        }, 1500);
      } catch (err) {
        showMessage('コピーに失敗しました', 'error');
      }
    });
  });

  // 色を表示
  function displayColor(hexColor) {
    resultDiv.classList.remove('hidden');
    colorPreview.style.backgroundColor = hexColor;
    
    hexValue.value = hexColor.toUpperCase();
    
    const rgb = hexToRgb(hexColor);
    rgbValue.value = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
    
    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    hslValue.value = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
  }

  // HEXをRGBに変換
  function hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null;
  }

  // RGBをHSLに変換
  function rgbToHsl(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;
    
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;

    if (max === min) {
      h = s = 0;
    } else {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      
      switch (max) {
        case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
        case g: h = ((b - r) / d + 2) / 6; break;
        case b: h = ((r - g) / d + 4) / 6; break;
      }
    }

    return {
      h: Math.round(h * 360),
      s: Math.round(s * 100),
      l: Math.round(l * 100)
    };
  }

  // 履歴に追加
  function addToHistory(hexColor) {
    let history = JSON.parse(localStorage.getItem('colorHistory') || '[]');
    
    // 重複を削除
    history = history.filter(c => c.toLowerCase() !== hexColor.toLowerCase());
    
    // 先頭に追加
    history.unshift(hexColor);
    
    // 最大10件
    if (history.length > 10) {
      history = history.slice(0, 10);
    }
    
    localStorage.setItem('colorHistory', JSON.stringify(history));
    loadHistory();
  }

  // 履歴を読み込む
  function loadHistory() {
    const history = JSON.parse(localStorage.getItem('colorHistory') || '[]');
    historyList.innerHTML = '';
    
    history.forEach(color => {
      const item = document.createElement('div');
      item.className = 'history-item';
      item.style.backgroundColor = color;
      item.title = color;
      item.addEventListener('click', () => {
        displayColor(color);
      });
      historyList.appendChild(item);
    });
  }

  // メッセージ表示
  function showMessage(text, type = 'info') {
    messageEl.textContent = text;
    messageEl.className = 'message ' + type;
    
    if (type === 'success' || type === 'info') {
      setTimeout(() => {
        messageEl.textContent = '';
        messageEl.className = 'message';
      }, 3000);
    }
  }
});
