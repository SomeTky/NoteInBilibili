// 当弹窗加载时执行
document.addEventListener('DOMContentLoaded', async () => {
  try {
    // 获取当前活动标签页
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (!tab?.url) {
        showError();
        return;
    };

    // 显示当前URL
    const urlDisplay = document.getElementById('url-display');
    urlDisplay.textContent = tab.url;
    
    // 解析URL
    const url = new URL(tab.url);
    const domain = url.hostname;
    const pageKey = url.pathname.split('/')[2]

    if (domain != "www.bilibili.com" || !pageKey) {
        showError();
        return;
    }
    
    // 加载之前保存的笔记（如果有）
    loadSavedNote(domain, pageKey);
    
    // 绑定保存按钮事件
    document.getElementById('save-note').addEventListener('click', () => {
        saveNote(domain, pageKey, tab);
    });
    
  } catch (error) {
        console.error('弹窗初始化失败:', error);
        showError();
  }
});

// 加载已保存的笔记
async function loadSavedNote(domain, pageKey) {
    try {
        const result = await chrome.storage.local.get(domain);
        const domainData = result[domain] || {};
        const pageData = domainData[pageKey];
        
        if (pageData?.note) {
            document.getElementById('note-input').value = pageData.note;
        }
    } catch (error) {
        console.error('加载笔记失败:', error);
    }
}

// 保存笔记
async function saveNote(domain, pageKey, tab) {
  const note = document.getElementById('note-input').value.trim();
  
  if (!note) return;
  
  try {
    // 获取现有数据
    const result = await chrome.storage.local.get(domain);
    const domainData = result[domain] || {};
    
    // 更新当前页面的数据
    domainData[pageKey] = {
      url: tab.url,
      title: tab.title,
      note: note,
      savedAt: Date.now()
    };
    
    // 保存回storage
    await chrome.storage.local.set({ [domain]: domainData });
    
    // 显示保存成功提示
    const savedInfo = document.getElementById('saved-info');
    savedInfo.textContent = '✓ 笔记已保存';
    savedInfo.classList.add('show');
    
    // 2秒后隐藏提示
    setTimeout(() => {
      savedInfo.classList.remove('show');
    }, 2000);
    
  } catch (error) {
    console.error('保存笔记失败:', error);
    alert('保存失败，请重试');
  }
}

function showError() {
  document.getElementById('popup-content').classList.add('hidden');
  document.getElementById('error-content').classList.remove('hidden');
}