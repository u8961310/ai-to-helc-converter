const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const progressArea = document.getElementById('progressArea');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');
const resultsArea = document.getElementById('resultsArea');
const resultsList = document.getElementById('resultsList');
const downloadAllBtn = document.getElementById('downloadAllBtn');
const resetBtn = document.getElementById('resetBtn');

let convertedFiles = [];

// 點擊上傳區域觸發檔案選擇
uploadArea.addEventListener('click', () => {
    fileInput.click();
});

// 檔案選擇處理
fileInput.addEventListener('change', (e) => {
    handleFiles(e.target.files);
});

// 拖曳上傳處理
uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('dragover');
});

uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('dragover');
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
    handleFiles(e.dataTransfer.files);
});

// 處理檔案
async function handleFiles(files) {
    const heicFiles = Array.from(files).filter(file =>
        file.type === 'image/heic' ||
        file.type === 'image/heif' ||
        file.name.toLowerCase().endsWith('.heic') ||
        file.name.toLowerCase().endsWith('.heif')
    );

    if (heicFiles.length === 0) {
        alert('請選擇 HEIC 或 HEIF 格式的圖片檔案');
        return;
    }

    // 隱藏上傳區域，顯示進度條
    uploadArea.classList.add('hidden');
    progressArea.classList.remove('hidden');
    resultsArea.classList.add('hidden');
    convertedFiles = [];

    // 轉換所有檔案
    const totalFiles = heicFiles.length;
    for (let i = 0; i < totalFiles; i++) {
        const file = heicFiles[i];
        progressText.textContent = `正在轉換 ${i + 1} / ${totalFiles}: ${file.name}`;

        try {
            const convertedBlob = await convertHeicToJpg(file);
            const fileName = file.name.replace(/\.(heic|heif)$/i, '.jpg');

            convertedFiles.push({
                name: fileName,
                blob: convertedBlob,
                originalSize: file.size,
                convertedSize: convertedBlob.size
            });

            const progress = ((i + 1) / totalFiles) * 100;
            progressFill.style.width = `${progress}%`;
        } catch (error) {
            console.error(`轉換失敗: ${file.name}`, error);
            alert(`轉換失敗: ${file.name}\n錯誤: ${error.message}`);
        }
    }

    // 顯示結果
    showResults();
}

// 使用 heic2any 函式庫轉換 HEIC 到 JPG
async function convertHeicToJpg(file) {
    try {
        const convertedBlob = await heic2any({
            blob: file,
            toType: 'image/jpeg',
            quality: 0.9
        });

        // heic2any 可能返回陣列，如果是陣列就取第一個
        return Array.isArray(convertedBlob) ? convertedBlob[0] : convertedBlob;
    } catch (error) {
        throw new Error(`HEIC 轉換錯誤: ${error.message}`);
    }
}

// 顯示轉換結果
function showResults() {
    progressArea.classList.add('hidden');
    resultsArea.classList.remove('hidden');
    resultsList.innerHTML = '';

    convertedFiles.forEach((file, index) => {
        const resultItem = document.createElement('div');
        resultItem.className = 'result-item';

        const resultInfo = document.createElement('div');
        resultInfo.className = 'result-info';

        const resultName = document.createElement('div');
        resultName.className = 'result-name';
        resultName.textContent = file.name;

        const resultSize = document.createElement('div');
        resultSize.className = 'result-size';
        resultSize.textContent = `原始: ${formatFileSize(file.originalSize)} → 轉換後: ${formatFileSize(file.convertedSize)}`;

        resultInfo.appendChild(resultName);
        resultInfo.appendChild(resultSize);

        const downloadBtn = document.createElement('button');
        downloadBtn.className = 'btn btn-download';
        downloadBtn.textContent = '下載';
        downloadBtn.onclick = () => downloadFile(file);

        resultItem.appendChild(resultInfo);
        resultItem.appendChild(downloadBtn);
        resultsList.appendChild(resultItem);
    });
}

// 下載單個檔案
function downloadFile(file) {
    const url = URL.createObjectURL(file.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// 下載全部檔案
downloadAllBtn.addEventListener('click', () => {
    convertedFiles.forEach(file => {
        setTimeout(() => downloadFile(file), 100);
    });
});

// 重新上傳
resetBtn.addEventListener('click', () => {
    uploadArea.classList.remove('hidden');
    progressArea.classList.add('hidden');
    resultsArea.classList.add('hidden');
    fileInput.value = '';
    convertedFiles = [];
    resultsList.innerHTML = '';
    progressFill.style.width = '0%';
});

// 格式化檔案大小
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}
