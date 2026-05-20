// ── Google Apps Script Login Config ──
// Set this to your deployed GAS web app URL
var GAS_URL = 'https://script.google.com/macros/s/AKfycbzkXVNuj5tzFLiWDjkoRrHYYWFK3v1DC7vLcuVZXoas5r25mE9CmXL-8V7g8r-kJ68j/exec';

// ── DOM references ──
var topicInput = document.getElementById('topicInput');
var authorInput = document.getElementById('authorInput');
var generateStructureBtn = document.getElementById('generateStructure');
var step2 = document.getElementById('step2');
var step3 = document.getElementById('step3');
var stepCover = document.getElementById('stepCover');
var stepTOC = document.getElementById('stepTOC');
var structureList = document.getElementById('structureList');
var generateAllContentBtn = document.getElementById('generateAllContent');
var chaptersContainer = document.getElementById('chaptersContainer');
var loadingIndicator = document.getElementById('loadingIndicator');
var loadingText = document.getElementById('loadingText');
var exportBtn = document.getElementById('exportBtn');
var exportPdfBtn = document.getElementById('exportPdfBtn');
var generateCoverBtn = document.getElementById('generateCover');
var generateTOCBtn = document.getElementById('generateTOC');
var coverTitle = document.getElementById('coverTitle');
var coverAuthor = document.getElementById('coverAuthor');
var tocList = document.getElementById('tocList');
var abstractContent = document.getElementById('abstractContent');
var toggleCover = document.getElementById('toggleCover');
var toggleTOC = document.getElementById('toggleTOC');
var toggleAbstract = document.getElementById('toggleAbstract');
var coverContent = document.getElementById('coverContent');
var tocContent = document.getElementById('tocContent');
var abstractContentWrapper = document.getElementById('abstractContentWrapper');
var generateAbstractBtn = document.getElementById('generateAbstract');
var generateReferencesBtn = document.getElementById('generateReferences');
var toggleReferences = document.getElementById('toggleReferences');
var referencesContent = document.getElementById('referencesContent');
var referencesList = document.getElementById('referencesList');

var openSettings = document.getElementById('openSettings');
var closeSettings = document.getElementById('closeSettings');
var themeToggle = document.getElementById('themeToggle');
var themeIcon = document.getElementById('themeIcon');
var settingsModal = document.getElementById('settingsModal');
var providerSelect = document.getElementById('providerSelect');
var groqSettings = document.getElementById('groqSettings');
var geminiSettings = document.getElementById('geminiSettings');
var groqApiKeyInput = document.getElementById('groqApiKeyInput');
var groqModelSelect = document.getElementById('groqModelSelect');
var groqCustomModelInput = document.getElementById('groqCustomModelInput');
var geminiApiKeyInput = document.getElementById('geminiApiKeyInput');
var geminiModelSelect = document.getElementById('geminiModelSelect');
var saveSettings = document.getElementById('saveSettings');
var toggleStructure = document.getElementById('toggleStructure');
var structureContent = document.getElementById('structureContent');
var stepReferences = document.getElementById('stepReferences');
var stepAbstract = document.getElementById('stepAbstract');

var deepseekSettings = document.getElementById('deepseekSettings');
var deepseekApiKeyInput = document.getElementById('deepseekApiKeyInput');
var deepseekModelSelect = document.getElementById('deepseekModelSelect');

var localSettings = document.getElementById('localSettings');
var localBaseUrlInput = document.getElementById('localBaseUrlInput');
var localModelInput = document.getElementById('localModelInput');

var openrouterSettings = document.getElementById('openrouterSettings');
var openrouterApiKeyInput = document.getElementById('openrouterApiKeyInput');
var openrouterModelSelect = document.getElementById('openrouterModelSelect');

var currentProvider = localStorage.getItem('ai_provider') || 'groq';
var groqApiKey = localStorage.getItem('groq_api_key') || '';
var geminiApiKey = localStorage.getItem('gemini_api_key') || '';
var deepseekApiKey = localStorage.getItem('deepseek_api_key') || '';
var groqModel = localStorage.getItem('groq_model') || 'llama-3.3-70b-versatile';
var groqCustomModel = localStorage.getItem('groq_custom_model') || '';
var geminiModel = localStorage.getItem('gemini_model') || 'gemini-pro';
var deepseekModel = localStorage.getItem('deepseek_model') || 'deepseek-chat';
var localBaseUrl = localStorage.getItem('local_base_url') || 'http://localhost:11434/v1';
var localModel = localStorage.getItem('local_model') || 'llama3';
var openrouterApiKey = localStorage.getItem('openrouter_api_key') || '';
var openrouterModel = localStorage.getItem('openrouter_model') || 'google/gemini-2.0-flash-001';

var fixedChapters = [
    { title: 'บทนำ', subtitle: 'Introduction', desc: 'ความเป็นมา วัตถุประสงค์ สมมติฐาน ขอบเขตการวิจัย และนิยามศัพท์' },
    { title: 'การทบทวนวรรณกรรม', subtitle: 'Literature Review', desc: 'แนวคิด ทฤษฎี และงานวิจัยที่เกี่ยวข้อง' },
    { title: 'ระเบียบวิธีวิจัย', subtitle: 'Research Methodology', desc: 'รูปแบบการวิจัย ประชากร เครื่องมือ และการวิเคราะห์ข้อมูล' },
    { title: 'ผลการวิเคราะห์ข้อมูล', subtitle: 'Data Analysis Results', desc: 'การนำเสนอและวิเคราะห์ข้อมูลตามวัตถุประสงค์การวิจัย' },
    { title: 'สรุปและอภิปรายผล', subtitle: 'Conclusion and Discussion', desc: 'สรุปผล อภิปรายผล และข้อเสนอแนะ' }
];

var researchData = {
    topic: '',
    author: 'อดิศักดิ์ วงศ์วิทยาพิทักษ์',
    chapters: {},
    cover: '',
    toc: '',
    abstract: '',
    references: ''
};

// Custom prompt storage (in-memory + localStorage)
var customPrompts = JSON.parse(localStorage.getItem('custom_prompts') || '{}');

var promptDefaults = {
    structure: 'สำหรับหัวข้องานวิจัย "{topic}" จงสร้างคำอธิบายโดยละเอียดของรายงานวิจัย 5 บทต่อไปนี้\nReturn a JSON array of 5 objects with "title" and "description" fields (description = 2-3 sentences in Thai about what each chapter covers).\nOnly return the JSON array, no other text.',
    cover: 'Create an academic cover page in Thai for a research paper titled "{topic}" by {author}.\nWrite a professional subtitle (1-2 sentences in Thai) describing the significance of this research.\nReturn only the subtitle in Thai, no other text.',
    toc: 'สร้างสารบัญ (Table of Contents) สำหรับรายงานการวิจัย เรื่อง "{topic}"\nบทต่างๆ มีดังนี้: {chaptersJson}\nสำหรับแต่ละบท ให้สร้างหัวข้อย่อย 3-5 รายการที่ควรปรากฏในบทนั้นๆ\nReturn the result as a JSON array with objects containing "chapter" (บทที่), "title", and "subsections" (array of subsection titles in Thai).\nOnly return the JSON, no other text.',
    abstract: 'เขียนบทคัดย่อ (Abstract) ของรายงานการวิจัยในภาษาไทยเชิงวิชาการ เรื่อง "{topic}" โดย {author}\n\nรายงานวิจัยนี้ประกอบด้วย 5 บท ดังนี้:\n{chaptersList}\n\nบทคัดย่อควรประกอบด้วย:\n- ความเป็นมาและความสําคัญของปัญหา (2-3 ประโยค)\n- วัตถุประสงค์การวิจัย (3-5 ข้อ)\n- ระเบียบวิธีวิจัยโดยสรุป (2-3 ประโยค)\n- ผลการวิจัยโดยสรุป (3-5 ประโยค)\n- สรุปและข้อเสนอแนะ (2-3 ประโยค)\n- คำสำคัญ (Keywords): 3-5 คำ ทั้งภาษาไทยและภาษาอังกฤษ\n\nใช้ภาษาไทยเชิงวิชาการ ความยาว 300-500 คำ ใช้ markdown formatting หัวข้อ "บทคัดย่อ" และ "คำสำคัญ"',
    chapter_0: 'เขียนบทที่ 1 บทนำ ของงานวิจัยเรื่อง "{topic}" โดยมีเนื้อหาครบถ้วนดังนี้\n- ความสำคัญและที่มาของปัญหา : มีความยาว 5 หน้ากระดาษ A4 โดยขยายเนื้อหาให้ครอบคลุมประเด็นต่าง ๆ อย่างลึกซึ้งยิ่งขึ้น ทั้งในมิติของสถิติประเทศ ผลกระทบต่อเศรษฐกิจและสังคม การเจาะลึกถึงสาเหตุ และความจำเป็นเร่งด่วนในการวิจัยเรื่องนี้\n- วัตถุประสงค์ของการวิจัย\n- คำถามวิจัย\n- สมมติฐานการวิจัย (ถ้ามี)\n- ขอบเขตของการวิจัย\n- นิยามศัพท์เฉพาะ\n\nเขียนให้มีลักษณะเป็นงานวิจัยจริง ใช้ภาษาทางวิชาการ ชัดเจน กระชับ ใช้ markdown h2, h3 เพื่อแบ่งหัวข้อ',
    chapter_1: 'เขียนบทที่ 2 ทบทวนวรรณกรรม สำหรับงานวิจัยเรื่อง "{topic}" โดยครอบคลุมประเด็นดังนี้\n- ความรู้พื้นฐานเกี่ยวกับ "{topic}"\n- ทฤษฎี/แนวคิดเกี่ยวกับ "{topic}"\n- งานวิจัยที่เกี่ยวข้องทั้งในและต่างประเทศที่เชื่อมโยงกับหัวข้อ\n- สรุปกรอบแนวคิดในการวิจัย\n\nเขียนเป็นภาษาทางวิชาการ พร้อมเชื่อมโยงเนื้อหาอย่างเป็นระบบ ใช้ markdown h2, h3 เพื่อแบ่งหัวข้อ',
    chapter_2: 'เขียนบทที่ 3 ระเบียบวิธีวิจัย ของงานวิจัยเรื่อง "{topic}" โดยมีรายละเอียดดังนี้\n- ประชากรและกลุ่มตัวอย่าง\n- เครื่องมือวิจัย\n- วิธีการเก็บรวบรวมข้อมูล\n- วิธีการวิเคราะห์ข้อมูล\n- ระเบียบวิธีเชิงปฏิบัติ (เช่น โปรแกรมการปรับพฤติกรรม หรือแนวทางการทดลอง)\n\nใช้ภาษาทางวิชาการ และอธิบายให้ผู้อ่านเห็นภาพชัดเจน ใช้ markdown h2, h3 เพื่อแบ่งหัวข้อ',
    chapter_3: 'เขียนบทที่ 4 ผลการวิจัย ของงานวิจัยเรื่อง "{topic}" โดยสรุปผลที่ได้จากการทดลอง/การศึกษา\n- ข้อมูลเชิงพรรณนา (เช่น ลักษณะประชากร กลุ่มตัวอย่าง)\n- ผลการวิเคราะห์การเปลี่ยนแปลงพฤติกรรม\n- ผลต่อความรุนแรงของโรคเบาหวาน\n- ตารางหรือสรุปผลเชิงสถิติ (อธิบายเป็นข้อความ)\n\nเขียนเป็นภาษาทางวิชาการ อ่านง่าย และสื่อความชัดเจน ใช้ markdown h2, h3 เพื่อแบ่งหัวข้อ',
    chapter_4: 'เขียนบทที่ 5 สรุป อภิปรายผล และข้อเสนอแนะ ของงานวิจัยเรื่อง "{topic}" โดยมีเนื้อหาดังนี้\n- สรุปผลการวิจัย\n- อภิปรายผล: โดยเปรียบเทียบกับงานวิจัยที่เกี่ยวข้อง ให้มีความยาวเทียบเท่า 4 หน้ากระดาษ A4 โดยเพิ่มการวิเคราะห์เชิงลึก การเชื่อมโยงผลที่ได้เข้ากับทฤษฎีและบริบททางสังคมอย่างละเอียด พร้อมยกตัวอย่างงานวิจัยที่เกี่ยวข้องมาสนับสนุนอย่างเป็นรูปธรรม\n- ข้อจำกัดของการวิจัย\n- ข้อเสนอแนะสำหรับการนำผลไปใช้จริง\n- ข้อเสนอแนะสำหรับการวิจัยในอนาคต\n\nใช้ภาษาทางวิชาการและจัดเรียงเป็นหมวดหมู่ชัดเจน ใช้ markdown h2, h3 เพื่อแบ่งหัวข้อ',
    references: 'สร้างรายการบรรณานุกรม (References) สำหรับรายงานการวิจัย เรื่อง "{topic}"\n\nสร้างรายการเอกสารอ้างอิงที่เกี่ยวข้องกับหัวข้อนี้ จำนวน 10-15 รายการ\nประกอบด้วย:\n- หนังสือวิชาการ (Textbooks)\n- บทความวารสาร (Journal Articles)\n- งานวิจัยที่เกี่ยวข้อง\nThesis/Dissertation\n- แหล่งอ้างอิงอื่นๆ ที่น่าเชื่อถือ\n\nใช้รูปแบบการอ้างอิง APA 7th Edition (ภาษาไทยและภาษาอังกฤษ)\nเรียงตามลำดับตัวอักษร\n\nReturn as a markdown list'
};

function getPrompt(section, vars) {
    var template = customPrompts[section] || promptDefaults[section];
    if (!template) return '';
    var result = template;
    for (var key in vars) {
        if (vars.hasOwnProperty(key)) {
            var re = new RegExp('\\{' + key + '\\}', 'g');
            result = result.replace(re, vars[key]);
        }
    }
    return result;
}

function saveCustomPrompt(section, text) {
    if (text && text.trim()) {
        customPrompts[section] = text.trim();
    } else {
        delete customPrompts[section];
    }
    localStorage.setItem('custom_prompts', JSON.stringify(customPrompts));
}

function animateBtn(el) {
    if (!el) return;
    el.classList.add('btn-success');
    setTimeout(function() { el.classList.remove('btn-success'); }, 700);
}

function revealSection(el) {
    if (!el) return;
    el.classList.add('section-reveal');
    setTimeout(function() { el.classList.remove('section-reveal'); }, 500);
}

providerSelect.value = currentProvider;
showProviderSettings(currentProvider);

groqApiKeyInput.value = groqApiKey;
geminiApiKeyInput.value = geminiApiKey;
deepseekApiKeyInput.value = deepseekApiKey;
groqModelSelect.value = groqModel;
geminiModelSelect.value = geminiModel;
deepseekModelSelect.value = deepseekModel;
localBaseUrlInput.value = localBaseUrl;
localModelInput.value = localModel;
openrouterApiKeyInput.value = openrouterApiKey;
openrouterModelSelect.value = openrouterModel;

if (groqModel === 'custom') {
    groqCustomModelInput.style.display = 'block';
    groqCustomModelInput.value = groqCustomModel;
}

providerSelect.onchange = function() {
    currentProvider = providerSelect.value;
    showProviderSettings(currentProvider);
};

function updateStatusUI() {
    var statusText = document.getElementById('statusText');
    var providerName = currentProvider.charAt(0).toUpperCase() + currentProvider.slice(1);
    var modelName = '';
    
    if (currentProvider === 'groq') {
        modelName = groqModel === 'custom' ? groqCustomModel : groqModel;
    } else if (currentProvider === 'gemini') {
        modelName = geminiModel;
    } else if (currentProvider === 'deepseek') {
        modelName = deepseekModel;
    } else if (currentProvider === 'openrouter') {
        modelName = openrouterModel;
    } else if (currentProvider === 'local') {
        modelName = localModel;
    }
    
    statusText.textContent = providerName + ': ' + (modelName || 'Not set');
}

updateStatusUI();

function showProviderSettings(provider) {
    groqSettings.style.display = provider === 'groq' ? 'block' : 'none';
    geminiSettings.style.display = provider === 'gemini' ? 'block' : 'none';
    deepseekSettings.style.display = provider === 'deepseek' ? 'block' : 'none';
    openrouterSettings.style.display = provider === 'openrouter' ? 'block' : 'none';
    localSettings.style.display = provider === 'local' ? 'block' : 'none';
}

groqModelSelect.onchange = function() {
    groqCustomModelInput.style.display = groqModelSelect.value === 'custom' ? 'block' : 'none';
};

document.getElementById('testGeminiKey').onclick = async function() {
    var testKey = geminiApiKeyInput.value.trim();
    var resultDiv = document.getElementById('geminiTestResult');
    if (!testKey) {
        resultDiv.innerHTML = '<span style="color: #ff4d4d;">Please enter API key first</span>';
        return;
    }
    resultDiv.innerHTML = '<span style="color: #ffa500;">Testing API key...</span>';
    try {
        var listUrl = 'https://generativelanguage.googleapis.com/v1/models?key=' + testKey;
        var listResponse = await fetch(listUrl);
        if (!listResponse.ok) {
            resultDiv.innerHTML = '<span style="color: #ff4d4d;">API key is invalid</span>';
            return;
        }
        var modelsData = await listResponse.json();
        var models = (modelsData.models || []).filter(function(m) {
            return m.supportedGenerationMethods && m.supportedGenerationMethods.includes('generateContent');
        });
        geminiModelSelect.innerHTML = '';
        models.forEach(function(m) {
            var option = document.createElement('option');
            option.value = m.name.replace('models/', '');
            option.textContent = m.displayName || m.name;
            geminiModelSelect.appendChild(option);
        });
        animateBtn(document.getElementById('testGeminiKey'));
        resultDiv.innerHTML = '<span style="color: #4ade80;">Found ' + models.length + ' model(s)</span>';
    } catch (error) {
        resultDiv.innerHTML = '<span style="color: #ff4d4d;">Error: ' + error.message + '</span>';
    }
};

marked.setOptions({
    highlight: function(code, lang) {
        if (lang && hljs.getLanguage(lang)) {
            return hljs.highlight(code, { language: lang }).value;
        }
        return hljs.highlightAuto(code).value;
    },
    breaks: true
});

openSettings.onclick = function() { settingsModal.style.display = 'flex'; };
closeSettings.onclick = function() { settingsModal.style.display = 'none'; };
window.onclick = function(event) {
    if (event.target == settingsModal) settingsModal.style.display = 'none';
};

saveSettings.onclick = function() {
    currentProvider = providerSelect.value;
    localStorage.setItem('ai_provider', currentProvider);
    if (currentProvider === 'groq') {
        groqApiKey = groqApiKeyInput.value.trim();
        groqModel = groqModelSelect.value;
        groqCustomModel = groqCustomModelInput.value.trim();
        localStorage.setItem('groq_api_key', groqApiKey);
        localStorage.setItem('groq_model', groqModel);
        localStorage.setItem('groq_custom_model', groqCustomModel);
    } else if (currentProvider === 'gemini') {
        geminiApiKey = geminiApiKeyInput.value.trim();
        geminiModel = geminiModelSelect.value;
        localStorage.setItem('gemini_api_key', geminiApiKey);
        localStorage.setItem('gemini_model', geminiModel);
    } else if (currentProvider === 'deepseek') {
        deepseekApiKey = deepseekApiKeyInput.value.trim();
        deepseekModel = deepseekModelSelect.value;
        localStorage.setItem('deepseek_api_key', deepseekApiKey);
        localStorage.setItem('deepseek_model', deepseekModel);
    } else if (currentProvider === 'local') {
        localBaseUrl = localBaseUrlInput.value.trim();
        localModel = localModelInput.value.trim();
        localStorage.setItem('local_base_url', localBaseUrl);
        localStorage.setItem('local_model', localModel);
    } else if (currentProvider === 'openrouter') {
        openrouterApiKey = openrouterApiKeyInput.value.trim();
        openrouterModel = openrouterModelSelect.value;
        localStorage.setItem('openrouter_api_key', openrouterApiKey);
        localStorage.setItem('openrouter_model', openrouterModel);
    }
    settingsModal.style.display = 'none';
    updateStatusUI();
    animateBtn(saveSettings);
    Swal.fire({
        icon: 'success',
        title: 'Settings Saved!',
        text: 'Your API settings have been saved successfully.',
        confirmButtonColor: '#ea580c'
    });
};

toggleStructure.onclick = function() {
    var isCollapsed = structureContent.style.display === 'none';
    structureContent.style.display = isCollapsed ? 'flex' : 'none';
    toggleStructure.classList.toggle('collapsed', !isCollapsed);
};

toggleCover.onclick = function() {
    var isCollapsed = coverContent.style.display === 'none';
    coverContent.style.display = isCollapsed ? 'flex' : 'none';
    toggleCover.classList.toggle('collapsed', !isCollapsed);
};

toggleTOC.onclick = function() {
    var isCollapsed = tocContent.style.display === 'none';
    tocContent.style.display = isCollapsed ? 'flex' : 'none';
    toggleTOC.classList.toggle('collapsed', !isCollapsed);
};

toggleAbstract.onclick = function() {
    var isCollapsed = abstractContentWrapper.style.display === 'none';
    abstractContentWrapper.style.display = isCollapsed ? 'flex' : 'none';
    toggleAbstract.classList.toggle('collapsed', !isCollapsed);
};

toggleReferences.onclick = function() {
    var isCollapsed = referencesContent.style.display === 'none';
    referencesContent.style.display = isCollapsed ? 'flex' : 'none';
    toggleReferences.classList.toggle('collapsed', !isCollapsed);
};

// Theme toggle
var currentTheme = localStorage.getItem('theme') || 'dark';

function applyTheme(theme) {
    if (theme === 'light') {
        document.body.classList.add('light-theme');
        themeIcon.className = 'fas fa-moon';
    } else {
        document.body.classList.remove('light-theme');
        themeIcon.className = 'fas fa-sun';
    }
    localStorage.setItem('theme', theme);
    currentTheme = theme;
}

themeToggle.onclick = function() {
    applyTheme(currentTheme === 'dark' ? 'light' : 'dark');
};

applyTheme(currentTheme);

// Prompt editor toggles and auto-populate
document.querySelectorAll('.prompt-toggle').forEach(function(btn) {
    btn.onclick = function() {
        var targetId = btn.dataset.target;
        var wrapper = document.getElementById(targetId);
        var isHidden = wrapper.style.display === 'none';
        wrapper.style.display = isHidden ? 'block' : 'none';
        btn.classList.toggle('active', isHidden);

        // Auto-populate with default template (or saved custom prompt)
        if (isHidden) {
            var textarea = wrapper.querySelector('.prompt-textarea');
            var section = textarea.dataset.section;
            // Always show the prompt to edit: custom prompt if saved, else default
            var saved = customPrompts[section];
            textarea.value = saved || promptDefaults[section] || '';
        }
    };
});

// Save prompt on input (debounced)
document.querySelectorAll('.prompt-textarea').forEach(function(ta) {
    var debounceTimer;
    ta.oninput = function() {
        clearTimeout(debounceTimer);
        var self = this;
        debounceTimer = setTimeout(function() {
            var val = self.value.trim();
            saveCustomPrompt(self.dataset.section, val || '');
        }, 500);
    };
});

authorInput.oninput = function() {
    researchData.author = authorInput.value.trim() || 'ไม่ระบุชื่อ';
    coverAuthor.textContent = researchData.author;
};

generateCoverBtn.onclick = async function() {
    if (!researchData.topic) {
        Swal.fire({
            icon: 'warning',
            title: 'กรุณากรอกหัวข้องานวิจัย',
            text: 'โปรดกำหนดหัวข้องานวิจัยก่อน',
            confirmButtonColor: '#ea580c'
        });
        return;
    }
    var apiKey = '';
    if (currentProvider === 'groq') apiKey = groqApiKey;
    else if (currentProvider === 'gemini') apiKey = geminiApiKey;
    else if (currentProvider === 'deepseek') apiKey = deepseekApiKey;
    else if (currentProvider === 'openrouter') apiKey = openrouterApiKey;
    else if (currentProvider === 'local') apiKey = 'local';

    if (!apiKey) { 
        Swal.fire({
            icon: 'info',
            title: 'กรุณาใส่ API Key',
            text: 'โปรดป้อน API Key ในหน้า Settings',
            confirmButtonColor: '#ea580c'
        }).then(() => {
            settingsModal.style.display = 'flex';
        });
        return; 
    }
    loadingIndicator.classList.add('active');
    loadingText.textContent = 'AI กำลังสร้างปกหน้า...';
    generateCoverBtn.disabled = true;
    try {
        var prompt = getPrompt('cover', {
            topic: researchData.topic,
            author: researchData.author
        });
        var subtitle = await callAI(prompt);
        researchData.cover = subtitle;
        coverTitle.textContent = researchData.topic;
        coverAuthor.textContent = researchData.author;
        animateBtn(generateCoverBtn);
        Swal.fire({
            icon: 'success',
            title: 'สร้างปกหน้าสำเร็จ!',
            text: 'ปกหน้าของรายงานวิจัยถูกสร้างเรียบร้อยแล้ว',
            confirmButtonColor: '#ea580c'
        });
    } catch (error) {
        handleAIError(error, 'cover');
    } finally {
        loadingIndicator.classList.remove('active');
        generateCoverBtn.disabled = false;
    }
};

generateTOCBtn.onclick = async function() {
    if (!researchData.topic) {
        Swal.fire({
            icon: 'warning',
            title: 'กรุณากรอกหัวข้องานวิจัย',
            text: 'โปรดกำหนดหัวข้องานวิจัยก่อน',
            confirmButtonColor: '#ea580c'
        });
        return;
    }

    var apiKey = '';
    if (currentProvider === 'groq') apiKey = groqApiKey;
    else if (currentProvider === 'gemini') apiKey = geminiApiKey;
    else if (currentProvider === 'deepseek') apiKey = deepseekApiKey;
    else if (currentProvider === 'openrouter') apiKey = openrouterApiKey;
    else if (currentProvider === 'local') apiKey = 'local';

    if (!apiKey) { 
        Swal.fire({
            icon: 'info',
            title: 'กรุณาใส่ API Key',
            text: 'โปรดป้อน API Key ในหน้า Settings',
            confirmButtonColor: '#ea580c'
        }).then(() => {
            settingsModal.style.display = 'flex';
        });
        return; 
    }
    loadingIndicator.classList.add('active');
    loadingText.textContent = 'AI กำลังสร้างสารบัญ...';
    generateTOCBtn.disabled = true;
    try {
        var chapters = fixedChapters.map(function(ch, i) { return { number: i + 1, title: ch.title, subtitle: ch.subtitle }; });
        var prompt = getPrompt('toc', {
            topic: researchData.topic,
            chaptersJson: JSON.stringify(chapters)
        });
        var tocData = await callAI(prompt);
        var parsed = parseAIJSON(tocData);
        researchData.toc = parsed;
        renderTOC(parsed);
        animateBtn(generateTOCBtn);
        Swal.fire({
            icon: 'success',
            title: 'สร้างสารบัญสำเร็จ!',
            text: 'สารบัญของรายงานวิจัยถูกสร้างเรียบร้อยแล้ว',
            confirmButtonColor: '#ea580c'
        });
    } catch (error) {
        handleAIError(error, 'TOC');
    } finally {
        loadingIndicator.classList.remove('active');
        generateTOCBtn.disabled = false;
    }
};

generateAbstractBtn.onclick = async function() {
    if (!researchData.topic) {
        Swal.fire({
            icon: 'warning',
            title: 'กรุณากรอกหัวข้องานวิจัย',
            text: 'โปรดกำหนดหัวข้องานวิจัยก่อน',
            confirmButtonColor: '#ea580c'
        });
        return;
    }
    var apiKey = '';
    if (currentProvider === 'groq') apiKey = groqApiKey;
    else if (currentProvider === 'gemini') apiKey = geminiApiKey;
    else if (currentProvider === 'deepseek') apiKey = deepseekApiKey;
    else if (currentProvider === 'openrouter') apiKey = openrouterApiKey;
    else if (currentProvider === 'local') apiKey = 'local';

    if (!apiKey) { 
        Swal.fire({
            icon: 'info',
            title: 'กรุณาใส่ API Key',
            text: 'โปรดป้อน API Key ในหน้า Settings',
            confirmButtonColor: '#ea580c'
        }).then(() => {
            settingsModal.style.display = 'flex';
        });
        return; 
    }
    loadingIndicator.classList.add('active');
    loadingText.textContent = 'AI กำลังเขียนบทคัดย่อ...';
    generateAbstractBtn.disabled = true;
    try {
        var chaptersList = fixedChapters.map(function(ch, i) { return (i + 1) + '. ' + ch.title + ' (' + ch.subtitle + '): ' + (ch.desc || ''); }).join('\n');
        var prompt = getPrompt('abstract', {
            topic: researchData.topic,
            author: researchData.author,
            chaptersList: chaptersList
        });
        var content = await callAI(prompt);
        researchData.abstract = content;
        abstractContent.innerHTML = marked.parse(content);
        animateBtn(generateAbstractBtn);
        revealSection(abstractContent);
        Swal.fire({
            icon: 'success',
            title: 'สร้างบทคัดย่อสำเร็จ!',
            text: 'บทคัดย่อของรายงานวิจัยถูกสร้างเรียบร้อยแล้ว',
            confirmButtonColor: '#ea580c'
        });
    } catch (error) {
        handleAIError(error, 'abstract');
    } finally {
        loadingIndicator.classList.remove('active');
        generateAbstractBtn.disabled = false;
    }
};

generateStructureBtn.onclick = async function() {
    var topic = topicInput.value.trim();
    if (!topic) {
        Swal.fire({
            icon: 'warning',
            title: 'กรุณากรอกหัวข้องานวิจัย',
            text: 'โปรดป้อนหัวข้องานวิจัยก่อน',
            confirmButtonColor: '#ea580c'
        });
        return;
    }
    var apiKey = '';
    if (currentProvider === 'groq') apiKey = groqApiKey;
    else if (currentProvider === 'gemini') apiKey = geminiApiKey;
    else if (currentProvider === 'deepseek') apiKey = deepseekApiKey;
    else if (currentProvider === 'openrouter') apiKey = openrouterApiKey;
    else if (currentProvider === 'local') apiKey = 'local';

    if (!apiKey) { 
        Swal.fire({
            icon: 'info',
            title: 'กรุณาใส่ API Key',
            text: 'โปรดป้อน API Key ในหน้า Settings',
            confirmButtonColor: '#ea580c'
        }).then(() => {
            settingsModal.style.display = 'flex';
        });
        return; 
    }
    researchData.topic = topic;
    researchData.author = authorInput.value.trim() || 'ไม่ระบุชื่อ';
    coverTitle.textContent = topic;
    coverAuthor.textContent = researchData.author;
    loadingIndicator.classList.add('active');
    loadingText.textContent = 'AI กำลังสร้างคำอธิบายโครงร่างรายงาน...';
    generateStructureBtn.disabled = true;
    try {
        // Use fixed 5-chapter structure, but enhance descriptions via AI
        var prompt = getPrompt('structure', {
            topic: topic
        });
        var structure = await callAI(prompt);
        var parsed = parseAIJSON(structure);
        
        // If AI returns valid descriptions, merge them; otherwise use fixed defaults
        if (parsed && parsed.length === 5) {
            for (var i = 0; i < 5; i++) {
                if (parsed[i] && parsed[i].description) {
                    fixedChapters[i].desc = parsed[i].description;
                }
            }
        }
        
        renderStructure(fixedChapters);
        stepCover.style.display = 'block';
        stepTOC.style.display = 'block';
        stepAbstract.style.display = 'block';
        step2.style.display = 'block';
        step3.style.display = 'none';
        stepReferences.style.display = 'none';
        revealSection(stepCover);
        animateBtn(generateStructureBtn);
    } catch (error) {
        // Fallback: render with fixed chapters even if AI fails
        renderStructure(fixedChapters);
        stepCover.style.display = 'block';
        stepTOC.style.display = 'block';
        stepAbstract.style.display = 'block';
        step2.style.display = 'block';
        step3.style.display = 'none';
        stepReferences.style.display = 'none';
        revealSection(stepCover);
        animateBtn(generateStructureBtn);
    } finally {
        loadingIndicator.classList.remove('active');
        generateStructureBtn.disabled = false;
    }
};

function renderStructure(chapters) {
    structureList.innerHTML = '';
    chapters.forEach(function(chapter, index) {
        var item = document.createElement('div');
        item.className = 'chapter-item';
        var subtitleHtml = chapter.subtitle ? '<span style="font-size: 11px; color: var(--text-muted); margin-left: 8px;">(' + chapter.subtitle + ')</span>' : '';
        item.innerHTML = '<div class="chapter-number">' + (index + 1) + '</div><div class="chapter-title"><strong>' + chapter.title + '</strong>' + subtitleHtml + '<div style="font-size: 12px; color: var(--text-muted); margin-top: 4px;">' + (chapter.desc || chapter.description || '') + '</div></div><button class="chapter-generate-btn" data-index="' + index + '"><i class="fas fa-bolt"></i> สร้าง</button>';
        structureList.appendChild(item);
    });
    structureList.querySelectorAll('.chapter-generate-btn').forEach(function(btn) {
        btn.onclick = function() { generateChapterContent(parseInt(btn.dataset.index)); };
    });
}

generateAllContentBtn.onclick = async function() {
    step3.style.display = 'block';
    chaptersContainer.innerHTML = '';
    for (var i = 0; i < fixedChapters.length; i++) {
        await generateChapterContent(i);
    }
    stepReferences.style.display = 'block';
    animateBtn(generateAllContentBtn);
    revealSection(stepReferences);
    Swal.fire({
        icon: 'success',
        title: 'สร้างเนื้อหาครบทุกบท!',
        text: 'เนื้อหาทั้ง 5 บทถูกสร้างเรียบร้อยแล้ว สามารถสร้างบรรณานุกรมต่อได้',
        confirmButtonColor: '#ea580c'
    });
};

async function generateChapterContent(index) {
    var chapter = fixedChapters[index];
    var apiKey = '';
    if (currentProvider === 'groq') apiKey = groqApiKey;
    else if (currentProvider === 'gemini') apiKey = geminiApiKey;
    else if (currentProvider === 'deepseek') apiKey = deepseekApiKey;
    else if (currentProvider === 'openrouter') apiKey = openrouterApiKey;
    else if (currentProvider === 'local') apiKey = 'local';

    if (!apiKey) { 
        Swal.fire({
            icon: 'info',
            title: 'กรุณาใส่ API Key',
            text: 'โปรดป้อน API Key ในหน้า Settings',
            confirmButtonColor: '#ea580c'
        }).then(() => {
            settingsModal.style.display = 'flex';
        });
        return ''; 
    }
    loadingIndicator.classList.add('active');
    loadingText.textContent = 'กำลังสร้างเนื้อหา: บทที่ ' + (index + 1) + ' ' + chapter.title;
    var btn = structureList.querySelector('[data-index="' + index + '"]');
    if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> กำลังสร้าง';
    }
    try {
        var prompt = getPrompt('chapter_' + index, {
            topic: researchData.topic
        });
        var content = await callAI(prompt);
        researchData.chapters[index] = content;
        renderChapterContent(index, 'บทที่ ' + (index + 1) + ': ' + chapter.title, content);
        step3.style.display = 'block';
        revealSection(step3);
        animateBtn(btn);
    } catch (error) {
        handleAIError(error, 'บทที่ ' + (index + 1));
    } finally {
        loadingIndicator.classList.remove('active');
        if (btn) { btn.disabled = false; btn.innerHTML = '<i class="fas fa-check"></i> เสร็จ'; }
    }
}

function renderChapterContent(index, title, content) {
    var existing = chaptersContainer.querySelector('[data-chapter="' + index + '"]');
    if (!existing) {
        existing = document.createElement('div');
        existing.className = 'chapter-content';
        existing.dataset.chapter = index;
        chaptersContainer.appendChild(existing);
    }
    existing.innerHTML = '<div class="chapter-content-header"><div class="chapter-number">' + (index + 1) + '</div><h3>' + title + '</h3><button class="copy-btn" data-index="' + index + '" title="Copy content"><i class="fas fa-copy"></i></button></div><div class="chapter-content-body">' + marked.parse(content) + '</div>';
    existing.querySelector('.copy-btn').onclick = function() {
        var chapterContent = researchData.chapters[index];
        navigator.clipboard.writeText(chapterContent).then(function() {
            var btn = existing.querySelector('.copy-btn');
            btn.innerHTML = '<i class="fas fa-check"></i>';
            setTimeout(function() { btn.innerHTML = '<i class="fas fa-copy"></i>'; }, 2000);
        });
    };
}

generateReferencesBtn.onclick = async function() {
    if (!researchData.topic || Object.keys(researchData.chapters).length === 0) {
        Swal.fire({
            icon: 'warning',
            title: 'เนื้อหายังไม่พร้อม',
            text: 'โปรดสร้างเนื้อหาทั้ง 5 บทก่อนสร้างบรรณานุกรม',
            confirmButtonColor: '#ea580c'
        });
        return;
    }
    var apiKey = '';
    if (currentProvider === 'groq') apiKey = groqApiKey;
    else if (currentProvider === 'gemini') apiKey = geminiApiKey;
    else if (currentProvider === 'deepseek') apiKey = deepseekApiKey;
    else if (currentProvider === 'openrouter') apiKey = openrouterApiKey;
    else if (currentProvider === 'local') apiKey = 'local';

    if (!apiKey) { 
        Swal.fire({
            icon: 'info',
            title: 'กรุณาใส่ API Key',
            text: 'โปรดป้อน API Key ในหน้า Settings',
            confirmButtonColor: '#ea580c'
        }).then(() => {
            settingsModal.style.display = 'flex';
        });
        return; 
    }
    loadingIndicator.classList.add('active');
    loadingText.textContent = 'AI กำลังสร้างบรรณานุกรม...';
    generateReferencesBtn.disabled = true;
    try {
        var chaptersList = fixedChapters.map(function(ch, i) { return (i + 1) + '. ' + ch.title + ' (' + ch.subtitle + ')'; }).join('\n');
        var prompt = getPrompt('references', {
            topic: researchData.topic,
            chaptersList: chaptersList
        });
        var content = await callAI(prompt);
        researchData.references = content;
        referencesList.innerHTML = marked.parse(content);
        animateBtn(generateReferencesBtn);
        revealSection(stepReferences);
        Swal.fire({
            icon: 'success',
            title: 'สร้างบรรณานุกรมสำเร็จ!',
            text: 'รายการบรรณานุกรมถูกสร้างเรียบร้อยแล้ว',
            confirmButtonColor: '#ea580c'
        });
    } catch (error) {
        handleAIError(error, 'references');
    } finally {
        loadingIndicator.classList.remove('active');
        generateReferencesBtn.disabled = false;
    }
};

function handleAIError(error, context) {
    var msg = error.message;
    var lowerMsg = msg.toLowerCase();
    
    if (lowerMsg.includes('insufficient balance') || lowerMsg.includes('insufficient_balance')) {
        msg = "ยอดเงินคงเหลือไม่เพียงพอ (Insufficient Balance): กรุณาเติมเงินในบัญชี DeepSeek ของคุณ หรือเปลี่ยนไปใช้ Provider อื่น (Groq/Gemini) ในหน้า Settings";
    } else if (lowerMsg.includes('high demand') || lowerMsg.includes('rate limit') || lowerMsg.includes('429')) {
        msg = "ระบบหนาแน่น (Provider Busy): " + msg + "\n\nคำแนะนำ: ลองเปลี่ยน Model หรือ Provider อื่นในหน้า Settings";
    } else if (lowerMsg.includes('api key') || lowerMsg.includes('unauthorized')) {
        msg = "API Key ไม่ถูกต้อง: กรุณาตรวจสอบความถูกต้องของ Key ในหน้า Settings";
    } else if (lowerMsg.includes('failed to fetch') || lowerMsg.includes('networkerror')) {
        if (currentProvider === 'local') {
            msg = "ไม่สามารถเชื่อมต่อกับ Local AI ได้ (Failed to fetch):\n1. ตรวจสอบว่าเปิดโปรแกรม (Ollama/LM Studio) และ Start Server หรือยัง\n2. ตรวจสอบ URL และ Port ใน Settings ให้ถูกต้อง\n3. (สำคัญ) ตรวจสอบการตั้งค่า CORS ในโปรแกรม AI ของคุณให้ยินยอมการเชื่อมต่อจาก Browser";
        } else {
            msg = "ปัญหาการเชื่อมต่อเครือข่าย: กรุณาตรวจสอบอินเทอร์เน็ตของคุณ หรืออาจเกิดจากปัญหา CORS";
        }
    }
    
    Swal.fire({
        icon: 'error',
        title: 'AI Generation Error',
        text: `Error generating ${context}: ${msg}`,
        confirmButtonColor: '#ea580c'
    });
}

function parseAIJSON(text) {
    try {
        // Remove markdown code blocks if present
        var cleaned = text.replace(/```(?:json)?\s*([\s\S]*?)\s*```/g, '$1').trim();
        return JSON.parse(cleaned);
    } catch (e) {
        // If it still fails, try to find the first [ or { and the last ] or }
        var startIdx = text.indexOf('[');
        var startIdxObj = text.indexOf('{');
        var start = (startIdx !== -1 && (startIdxObj === -1 || startIdx < startIdxObj)) ? startIdx : startIdxObj;
        
        var endIdx = text.lastIndexOf(']');
        var endIdxObj = text.lastIndexOf('}');
        var end = (endIdx !== -1 && (endIdxObj === -1 || endIdx > endIdxObj)) ? endIdx : endIdxObj;
        
        if (start !== -1 && end !== -1 && end > start) {
            try {
                var extracted = text.substring(start, end + 1);
                return JSON.parse(extracted);
            } catch (e2) {
                throw new Error("Failed to parse AI JSON: " + text.substring(0, 100) + "...");
            }
        }
        throw new Error("Invalid JSON format from AI: " + text.substring(0, 100) + "...");
    }
}

async function callAI(prompt, retryCount = 0) {
    try {
        if (currentProvider === 'groq') {
            return await callGroq(prompt);
        } else if (currentProvider === 'deepseek') {
            return await callDeepSeek(prompt);
        } else if (currentProvider === 'openrouter') {
            return await callOpenRouter(prompt);
        } else if (currentProvider === 'local') {
            return await callLocalAI(prompt);
        } else {
            return await callGemini(prompt);
        }
    } catch (error) {
        var errorMsg = error.message.toLowerCase();
        var isRetryable = errorMsg.includes('high demand') || 
                         errorMsg.includes('rate limit') || 
                         errorMsg.includes('429') ||
                         errorMsg.includes('overloaded');
        
        if (isRetryable && retryCount < 2) {
            var waitSec = Math.pow(2, retryCount + 1);
            loadingText.textContent = `High demand. Retrying in ${waitSec}s... (Attempt ${retryCount + 1}/2)`;
            await new Promise(resolve => setTimeout(resolve, waitSec * 1000));
            return await callAI(prompt, retryCount + 1);
        }
        throw error;
    }
}

async function callGroq(prompt) {
    var model = groqModel === 'custom' ? groqCustomModel : groqModel;
    var response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + groqApiKey
        },
        body: JSON.stringify({
            model: model,
            messages: [{ role: "user", content: prompt }],
            temperature: 0.7
        })
    });
    if (!response.ok) {
        var errorData = await response.json();
        throw new Error(errorData.error && errorData.error.message ? errorData.error.message : 'HTTP Error ' + response.status);
    }
    var data = await response.json();
    if (data.choices && data.choices.length > 0 && data.choices[0].message) {
        return data.choices[0].message.content;
    }
    throw new Error('Unexpected response format: ' + JSON.stringify(data));
}

async function callGemini(prompt) {
    var apiVersion = 'v1';
    if (geminiModel.startsWith('gemini-1.5') || geminiModel.includes('flash')) {
        apiVersion = 'v1beta';
    }
    var url = 'https://generativelanguage.googleapis.com/' + apiVersion + '/models/' + geminiModel + ':generateContent?key=' + geminiApiKey;
    var response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }]
        })
    });
    if (!response.ok) {
        var errorData = await response.json();
        throw new Error(errorData.error && errorData.error.message ? errorData.error.message : 'HTTP Error ' + response.status);
    }
    var data = await response.json();
    if (data.candidates && data.candidates.length > 0 && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts.length > 0) {
        return data.candidates[0].content.parts[0].text;
    }
    return '';
}

async function callDeepSeek(prompt) {
    var response = await fetch('https://api.deepseek.com/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + deepseekApiKey
        },
        body: JSON.stringify({
            model: deepseekModel,
            messages: [{ role: "user", content: prompt }],
            temperature: 0.7
        })
    });
    if (!response.ok) {
        var errorData = await response.json();
        throw new Error(errorData.error && errorData.error.message ? errorData.error.message : 'HTTP Error ' + response.status);
    }
    var data = await response.json();
    if (data.choices && data.choices.length > 0 && data.choices[0].message) {
        return data.choices[0].message.content;
    }
    throw new Error('Unexpected response format: ' + JSON.stringify(data));
}

async function callOpenRouter(prompt) {
    var response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + openrouterApiKey,
            'HTTP-Referer': window.location.href,
            'X-Title': 'Research Paper Generator'
        },
        body: JSON.stringify({
            model: openrouterModel,
            messages: [{ role: "user", content: prompt }],
            temperature: 0.7
        })
    });
    if (!response.ok) {
        var errorData = await response.json();
        throw new Error(errorData.error && errorData.error.message ? errorData.error.message : 'HTTP Error ' + response.status);
    }
    var data = await response.json();
    if (data.choices && data.choices.length > 0 && data.choices[0].message) {
        return data.choices[0].message.content;
    }
    throw new Error('Unexpected response format: ' + JSON.stringify(data));
}

async function callLocalAI(prompt) {
    var baseUrl = localBaseUrl.trim();
    var url = baseUrl;
    
    // Normalize URL: Remove trailing slash for consistent logic
    if (url.endsWith('/')) url = url.slice(0, -1);

    // If the user didn't include the specific endpoint, add it
    if (!url.toLowerCase().endsWith('/chat/completions')) {
        // Special case: if using Ollama default port but missing /v1
        if (url.includes('11434') && !url.toLowerCase().endsWith('/v1')) {
            url += '/v1';
        }
        url += '/chat/completions';
    }

    var response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            model: localModel,
            messages: [{ role: "user", content: prompt }],
            temperature: 0.7
        })
    });
    
    if (!response.ok) {
        var errorText = await response.text();
        // If 404, it might be the wrong URL
        if (response.status === 404) {
            throw new Error(`Endpoint not found (404). Please check if your Base URL includes '/v1' (e.g., http://localhost:11434/v1). Current URL: ${url}`);
        }
        throw new Error('Local AI Error: ' + errorText || 'HTTP ' + response.status);
    }
    var data = await response.json();
    if (data.choices && data.choices.length > 0 && data.choices[0].message) {
        return data.choices[0].message.content;
    }
    throw new Error('Unexpected response format: ' + JSON.stringify(data));
}

exportBtn.onclick = function() {
    if (!researchData.topic || Object.keys(researchData.chapters).length === 0) {
        Swal.fire({
            icon: 'warning',
            title: 'เนื้อหายังไม่พร้อม',
            text: 'โปรดสร้างเนื้อหาทั้ง 5 บทก่อนส่งออก',
            confirmButtonColor: '#ea580c'
        });
        return;
    }
    var now = new Date();
    var year = now.getFullYear() + 543; // Buddhist year
    var dateStr = now.getFullYear() +
        String(now.getMonth() + 1).padStart(2, '0') +
        String(now.getDate()).padStart(2, '0') + '_' +
        String(now.getHours()).padStart(2, '0') +
        String(now.getMinutes()).padStart(2, '0') +
        String(now.getSeconds()).padStart(2, '0');
    var html = `<!DOCTYPE html>
<html lang="th">
<head>
<meta charset="UTF-8">
<title>${researchData.topic}</title>
<link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;600&display=swap" rel="stylesheet">
<style>
@font-face {
    font-family: 'TH Sarabun PSK';
    src: local('TH Sarabun PSK'), local('TH SarabunPSK');
    font-weight: normal;
    font-style: normal;
}
@font-face {
    font-family: 'TH Sarabun PSK';
    src: local('TH Sarabun PSK Bold'), local('TH SarabunPSK Bold');
    font-weight: bold;
    font-style: normal;
}
* { margin: 0; padding: 0; box-sizing: border-box; }
body { font-family: 'TH Sarabun PSK', 'Sarabun', Tahoma, 'Noto Sans Thai', sans-serif; max-width: 800px; margin: 40px auto; padding: 20px; line-height: 2.5; color: #333; }
h1 { color: #ea580c; line-height: 1.6; margin: 30px 0 20px 0; }
h2 { color: #c2410c; margin-top: 40px; margin-bottom: 15px; border-bottom: 2px solid #fed7aa; padding-bottom: 10px; line-height: 1.6; }
h3 { color: #9a3412; margin-top: 30px; margin-bottom: 12px; line-height: 1.6; }
h4 { color: #333; margin-top: 25px; margin-bottom: 10px; line-height: 1.6; }
p { margin-bottom: 1.2em; line-height: 2.5; text-align: justify; word-spacing: 0.05em; }
pre { background: #f5f5f5; padding: 15px; border-radius: 8px; overflow-x: auto; border: 1px solid #ddd; line-height: 1.8; margin: 15px 0; }
code { background: #f0f0f0; padding: 2px 6px; border-radius: 4px; font-family: monospace; }
.cover { text-align: center; padding: 80px 40px; background: linear-gradient(135deg, #7c2d12 0%, #ea580c 100%); color: white; border-radius: 12px; margin-bottom: 40px; }
.cover h1 { color: white; font-size: 32px; margin-bottom: 10px; }
.cover .label { font-size: 14px; opacity: 0.8; margin-bottom: 20px; letter-spacing: 2px; }
.cover p { font-size: 16px; margin-top: 10px; opacity: 0.9; text-align: center; line-height: 2.0; }
.cover .year { margin-top: 30px; font-size: 16px; opacity: 0.8; }
.toc { background: #fff7ed; padding: 30px; border-radius: 12px; margin: 30px 0; border: 1px solid #fed7aa; }
.toc h2 { border-bottom: 2px solid #ea580c; color: #ea580c; margin-top: 0; }
.toc-item { padding: 12px 0; border-bottom: 1px solid #fed7aa; line-height: 2.2; }
.toc-item:last-child { border-bottom: none; }
.abstract { background: #f0fdf4; padding: 30px; border-radius: 12px; margin: 30px 0; border-left: 6px solid #22c55e; line-height: 2.5; }
.abstract p { line-height: 2.5; margin-bottom: 1em; }
.references { background: #f8fafc; padding: 30px; border-radius: 12px; margin: 30px 0; border: 1px solid #e2e8f0; line-height: 2.5; }
.references p { line-height: 2.5; margin-bottom: 0.8em; }
.references h2 { color: #ea580c; }
ul, ol { margin: 12px 0 12px 30px; line-height: 2.5; }
li { margin-bottom: 8px; line-height: 2.5; }
blockquote { margin: 15px 0; padding: 10px 20px; border-left: 4px solid #ea580c; background: #f8fafc; line-height: 2.5; }
hr { margin: 30px 0; border: none; border-top: 1px solid #e2e8f0; }
@media print {
    body { width: 100%; margin: 0; padding: 0; }
    .cover { border-radius: 0; }
}
</style>
</head>
<body>
<div class="cover">
<div class="label">รายงานการวิจัย</div>
<h1>${researchData.topic}</h1>`;
    if (researchData.cover) {
        html += '<p style="font-size: 15px; margin-top: 15px;">' + researchData.cover + '</p>';
    }
    html += '<p>ผู้วิจัย: ' + researchData.author + '</p>';
    html += '<div class="year">พ.ศ. ' + year + '</div>';
    html += '</div>\n';
    if (researchData.abstract) {
        html += '<div class="abstract">' + marked.parse(researchData.abstract) + '</div>\n';
    }
    if (researchData.toc) {
        html += '<div class="toc"><h2>สารบัญ</h2>';
        researchData.toc.forEach(function(item) {
            html += '<div class="toc-item"><strong>บทที่ ' + item.chapter + ': ' + item.title + '</strong>';
            if (item.subsections) {
                html += '<br>' + item.subsections.map(function(sub) { return '└ ' + sub; }).join('<br>');
            }
            html += '</div>';
        });
        html += '</div>\n';
    }
    fixedChapters.forEach(function(chapter, index) {
        if (researchData.chapters[index]) {
            html += '<h2>บทที่ ' + (index + 1) + ': ' + chapter.title + '</h2>\n' + marked.parse(researchData.chapters[index]) + '\n';
        }
    });
    if (researchData.references) {
        html += '<div class="references"><h2>บรรณานุกรม</h2>' + marked.parse(researchData.references) + '</div>\n';
    }
    html += '</body>\n</html>';
    var blob = new Blob([html], { type: 'text/html' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'research_' + researchData.topic.replace(/[^a-zA-Z0-9\u0E00-\u0E7F]/g, '_') + '_' + dateStr + '.html';
    a.click();
    URL.revokeObjectURL(url);
    animateBtn(exportBtn);
    Swal.fire({
        icon: 'success',
        title: 'ส่งออก HTML สำเร็จ!',
        text: 'รายงานการวิจัยถูกส่งออกเป็นไฟล์ HTML เรียบร้อยแล้ว',
        confirmButtonColor: '#ea580c'
    });
};

// ── Login / Logout ──
var loginOverlay = document.getElementById('loginOverlay');
var loginForm = document.getElementById('loginForm');
var loginError = document.getElementById('loginError');
var loginBtn = document.getElementById('loginBtn');
var logoutBtn = document.getElementById('logoutBtn');

function isLoggedIn() {
  return localStorage.getItem('gas_logged_in') === 'true';
}

function requireLogin() {
  if (isLoggedIn()) return;
  loginOverlay.style.display = 'flex';
}

function doLogout() {
  localStorage.removeItem('gas_logged_in');
  loginOverlay.style.display = 'flex';
  document.getElementById('loginUsername').value = '';
  document.getElementById('loginPassword').value = '';
  loginError.textContent = '';
}

loginForm.onsubmit = async function (e) {
  e.preventDefault();
  var username = document.getElementById('loginUsername').value.trim();
  var password = document.getElementById('loginPassword').value.trim();

  if (!username || !password) {
    loginError.textContent = 'กรุณากรอกชื่อผู้ใช้และรหัสผ่าน';
    return;
  }

  loginBtn.disabled = true;
  loginBtn.textContent = 'กำลังตรวจสอบ...';
  loginError.textContent = '';

  try {
    var url = GAS_URL + '?username=' + encodeURIComponent(username) + '&password=' + encodeURIComponent(password);
    var resp = await fetch(url);
    var data = await resp.json();

    if (data.success) {
      localStorage.setItem('gas_logged_in', 'true');
      loginOverlay.style.display = 'none';
    } else {
      loginError.textContent = data.message || 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง';
    }
  } catch (err) {
    loginError.textContent = 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์: ' + err.message;
  } finally {
    loginBtn.disabled = false;
    loginBtn.textContent = 'เข้าสู่ระบบ';
  }
};

logoutBtn.onclick = doLogout;

// Protect the app: on load, check login state
(function () {
  if (isLoggedIn()) {
    loginOverlay.style.display = 'none';
  } else {
    loginOverlay.style.display = 'flex';
  }
})();

exportPdfBtn.onclick = async function() {
    if (!researchData.topic || Object.keys(researchData.chapters).length === 0) {
        Swal.fire({
            icon: 'warning',
            title: 'เนื้อหายังไม่พร้อม',
            text: 'โปรดสร้างเนื้อหาทั้ง 5 บทก่อนส่งออก',
            confirmButtonColor: '#ea580c'
        });
        return;
    }

    var year = new Date().getFullYear() + 543;

    var printHtml = `<!DOCTYPE html>
<html lang="th">
<head>
<meta charset="UTF-8">
<title>${researchData.topic}</title>
<link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
<style>
@font-face {
    font-family: 'TH Sarabun PSK';
    src: local('TH Sarabun PSK'), local('TH SarabunPSK');
    font-weight: normal;
    font-style: normal;
}
@font-face {
    font-family: 'TH Sarabun PSK';
    src: local('TH Sarabun PSK Bold'), local('TH SarabunPSK Bold');
    font-weight: bold;
    font-style: normal;
}
* { margin: 0; padding: 0; box-sizing: border-box; }
body {
    font-family: 'TH Sarabun PSK', 'Sarabun', Tahoma, 'Noto Sans Thai', sans-serif;
    max-width: 210mm;
    margin: 0 auto;
    padding: 15mm 20mm;
    color: #333;
    line-height: 2.5;
    font-size: 16pt;
}
h1 { color: #ea580c; line-height: 1.6; margin: 30px 0 20px 0; font-size: 28pt; }
h2 { color: #c2410c; margin-top: 40px; margin-bottom: 15px; border-bottom: 2px solid #fed7aa; padding-bottom: 10px; line-height: 1.6; font-size: 22pt; }
h3 { color: #9a3412; margin-top: 30px; margin-bottom: 12px; line-height: 1.6; font-size: 18pt; }
h4 { color: #333; margin-top: 25px; margin-bottom: 10px; line-height: 1.6; font-size: 16pt; }
p { margin-bottom: 1.2em; line-height: 2.5; text-align: justify; }
.cover-page {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    text-align: center;
    min-height: 90vh;
    padding: 60px 40px;
    margin-bottom: 40px;
    page-break-after: always;
}
.cover-page .label { font-size: 18pt; opacity: 0.7; margin-bottom: 30px; letter-spacing: 3px; text-transform: uppercase; }
.cover-page h1 { color: #ea580c; font-size: 32pt; margin-bottom: 15px; line-height: 1.4; }
.cover-page p { font-size: 16pt; opacity: 0.8; text-align: center; line-height: 2.0; }
.cover-page .year { margin-top: 40px; font-size: 16pt; opacity: 0.7; }
.abstract-section {
    background: #f0fdf4;
    padding: 30px;
    border-left: 6px solid #22c55e;
    margin: 30px 0;
    line-height: 2.5;
    page-break-inside: avoid;
}
.toc-section {
    background: #fff7ed;
    padding: 30px;
    border: 1px solid #fed7aa;
    margin: 30px 0;
    page-break-inside: avoid;
}
.toc-item { padding: 12px 0; border-bottom: 1px solid #fed7aa; line-height: 2.2; }
.toc-item:last-child { border-bottom: none; }
.chapter-section { page-break-before: always; }
.references-section {
    background: #f8fafc;
    padding: 30px;
    border: 1px solid #e2e8f0;
    margin: 30px 0;
    line-height: 2.5;
}
pre { background: #f4f4f4; padding: 15px; border-radius: 8px; font-size: 11pt; line-height: 1.8; margin: 15px 0; overflow-x: auto; }
code { font-family: 'Courier New', monospace; font-size: 11pt; background: #f0f0f0; padding: 2px 5px; border-radius: 3px; }
ul, ol { margin: 12px 0 12px 30px; line-height: 2.5; }
li { margin-bottom: 8px; line-height: 2.5; }
blockquote { margin: 15px 0; padding: 10px 20px; border-left: 4px solid #ea580c; background: #f8fafc; line-height: 2.5; }
img { max-width: 100%; height: auto; margin: 15px 0; }
hr { margin: 30px 0; border: none; border-top: 1px solid #e2e8f0; }
@media print {
    body { padding: 0; margin: 0; }
    .cover-page { min-height: 100vh; }
    .chapter-section { page-break-before: always; }
    .no-print { display: none; }
}
.toolbar {
    text-align: center;
    padding: 20px;
    background: #f8fafc;
    border-bottom: 1px solid #e2e8f0;
    position: sticky;
    top: 0;
    z-index: 1000;
}
.toolbar button {
    background: #ea580c;
    color: white;
    border: none;
    padding: 12px 32px;
    border-radius: 8px;
    font-size: 16px;
    cursor: pointer;
    font-family: 'Sarabun', sans-serif;
}
.toolbar button:hover { background: #c2410c; }
.toolbar .hint { font-size: 13px; color: #666; margin-top: 6px; }
</style>
</head>
<body>
<div class="toolbar no-print">
    <button onclick="window.print()"><i class="fas fa-file-pdf"></i> บันทึกเป็น PDF</button>
    <div class="hint">คลิกปุ่มด้านบน แล้วเลือก "บันทึกเป็น PDF" (Save as PDF) ในหน้าต่างพิมพ์</div>
</div>

<div class="cover-page">
    <div class="label">รายงานการวิจัย</div>
    <h1>${researchData.topic}</h1>
    ${researchData.cover ? '<p style="font-size: 16pt; margin-top: 15px;">' + researchData.cover + '</p>' : ''}
    <p>ผู้วิจัย: ${researchData.author}</p>
    <div class="year">พ.ศ. ${year}</div>
</div>`;

    if (researchData.abstract) {
        printHtml += '<div class="abstract-section">' + marked.parse(researchData.abstract) + '</div>';
    }

    if (researchData.toc) {
        printHtml += '<div class="toc-section"><h2>สารบัญ</h2>';
        researchData.toc.forEach(function(item) {
            printHtml += '<div class="toc-item"><strong>บทที่ ' + item.chapter + ': ' + item.title + '</strong>';
            if (item.subsections) {
                printHtml += '<br>' + item.subsections.map(function(sub) { return '└ ' + sub; }).join('<br>');
            }
            printHtml += '</div>';
        });
        printHtml += '</div>';
    }

    fixedChapters.forEach(function(chapter, index) {
        if (researchData.chapters[index]) {
            printHtml += '<div class="chapter-section">';
            printHtml += '<h2>บทที่ ' + (index + 1) + ': ' + chapter.title + '</h2>';
            printHtml += marked.parse(researchData.chapters[index]);
            printHtml += '</div>';
        }
    });

    if (researchData.references) {
        printHtml += '<div class="references-section"><h2>บรรณานุกรม</h2>' + marked.parse(researchData.references) + '</div>';
    }

    printHtml += '</body></html>';

    animateBtn(exportPdfBtn);
    var printWindow = window.open('', '_blank', 'width=900,height=700,scrollbars=yes');
    if (!printWindow) {
        Swal.fire({
            icon: 'error',
            title: 'ไม่สามารถเปิดหน้าต่างใหม่',
            text: 'กรุณาอนุญาตให้เปิด Pop-up สำหรับเว็บไซต์นี้ แล้วลองอีกครั้ง',
            confirmButtonColor: '#ea580c'
        });
        return;
    }
    printWindow.document.write(printHtml);
    printWindow.document.close();
    printWindow.focus();

    Swal.close();
};



