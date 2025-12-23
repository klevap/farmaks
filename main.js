// Глобальные переменные
let database = [];
let modalInstance = null;
let isEditMode = false; // По умолчанию режим просмотра

// Данные по умолчанию (если не удалось загрузить JSON)
const defaultData = [
    {
        id: 1,
        title: "Пример темы",
        variations: [
            { start: "Это пример частушки,\nЧтобы список не был пуст.", answers: ["Ответ раз", "Ответ два"] }
        ]
    }
];

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    modalInstance = new bootstrap.Modal(document.getElementById('addVariationModal'));
    
    if (window.renderLogos) window.renderLogos();
    if (window.setDynamicFavicon) window.setDynamicFavicon();
    
    // Попытка автозагрузки данных
    initAutoLoad();
});

// --- Логика загрузки и режимов ---

function initAutoLoad() {
    if (window.location.protocol.startsWith('http')) {
        fetch('./farmax_contest_v2.json')
            .then(response => {
                if (!response.ok) throw new Error("HTTP error " + response.status);
                return response.json();
            })
            .then(data => {
                database = data;
                renderList();
            })
            .catch(err => {
                console.error('Ошибка автозагрузки JSON:', err);
                document.getElementById('listContainer').innerHTML = '<div class="text-center text-danger py-4 border bg-light">Не удалось загрузить базу вопросов автоматически.</div>';
            });
    } else {
        document.getElementById('listContainer').innerHTML = '<div class="text-center text-muted py-4 border" style="background: var(--glass-card);"><small class="fw-bold">РЕЖИМ ЛОКАЛЬНОГО ФАЙЛА. ЗАГРУЗИТЕ БАЗУ ВРУЧНУЮ.</small></div>';
        updateCount();
    }
}

function toggleMode() {
    const switchEl = document.getElementById('modeSwitch');
    isEditMode = switchEl.checked;
    
    // --- ОПТИМИЗАЦИЯ ПРОИЗВОДИТЕЛЬНОСТИ ---
    // Находим главный контейнер
    const container = document.querySelector('.main-container');
    
    if (isEditMode) {
        // Если включен режим редактирования, добавляем класс,
        // который убирает backdrop-filter (блюр) и делает фон плотным.
        container.classList.add('performance-mode');
    } else {
        // В режиме просмотра возвращаем "стеклянный" эффект
        container.classList.remove('performance-mode');
    }
    // ---------------------------------------

    // Показываем/скрываем элементы управления
    const editElements = document.querySelectorAll('.edit-only');
    editElements.forEach(el => {
        if (isEditMode) {
            el.classList.remove('hidden');
        } else {
            el.classList.add('hidden');
        }
    });

    renderList();
}

// --- Функции интерфейса (Редактирование) ---

function addAnswerField(containerId, className = 'answer-input') {
    const container = document.getElementById(containerId);
    const div = document.createElement('div');
    div.className = 'input-group mb-2';
    div.innerHTML = `
        <input type="text" class="form-control ${className}" placeholder="Вариант ответа">
        <button class="btn btn-outline-danger" type="button" onclick="this.parentElement.remove()">×</button>
    `;
    container.appendChild(div);
}

function addNewTopic() {
    const title = document.getElementById('inputTitle').value.trim();
    const start = document.getElementById('inputStart').value.trim();
    
    const answerInputs = document.querySelectorAll('#answersContainer .answer-input');
    const answers = [];
    answerInputs.forEach(input => { if(input.value.trim()) answers.push(input.value.trim()); });

    if (!title || !start || answers.length === 0) {
        alert('Заполните название темы, текст первой частушки и хотя бы один ответ!');
        return;
    }

    const newTopic = {
        id: Date.now(),
        title: title,
        variations: [
            { start: start, answers: answers }
        ]
    };

    database.push(newTopic);
    renderList();
    
    document.getElementById('inputTitle').value = '';
    document.getElementById('inputStart').value = '';
    document.getElementById('answersContainer').innerHTML = `
        <div class="input-group mb-2"><input type="text" class="form-control answer-input" placeholder="Ответ 1"></div>
    `;
}

// --- Вариации ---

function openAddVariationModal(topicId) {
    document.getElementById('modalTopicId').value = topicId;
    document.getElementById('modalStart').value = '';
    document.getElementById('modalAnswersContainer').innerHTML = `
        <div class="input-group mb-2"><input type="text" class="form-control modal-answer-input" placeholder="Ответ"></div>
    `;
    modalInstance.show();
}

function saveNewVariation() {
    const topicId = parseInt(document.getElementById('modalTopicId').value);
    const start = document.getElementById('modalStart').value.trim();
    
    const answerInputs = document.querySelectorAll('.modal-answer-input');
    const answers = [];
    answerInputs.forEach(input => { if(input.value.trim()) answers.push(input.value.trim()); });

    if (!start || answers.length === 0) {
        alert('Заполните текст и ответы!');
        return;
    }

    const topic = database.find(t => t.id === topicId);
    if (topic) {
        topic.variations.push({ start, answers });
        renderList();
        modalInstance.hide();
    }
}

function deleteVariation(topicId, varIndex) {
    const topic = database.find(t => t.id === topicId);
    if (topic && confirm('Удалить этот вариант частушки?')) {
        topic.variations.splice(varIndex, 1);
        if (topic.variations.length === 0) {
            if(confirm('В этой теме не осталось частушек. Удалить тему целиком?')) {
                database = database.filter(t => t.id !== topicId);
            }
        }
        renderList();
    }
}

function deleteTopic(topicId) {
    if(confirm('Удалить всю тему и все её вариации?')) {
        database = database.filter(t => t.id !== topicId);
        renderList();
    }
}

// --- Логика скрытия/показа ответов (View Mode) ---

function toggleAnswer(element) {
    // Если уже открыт, ничего не делаем (или можно скрывать сразу, но по ТЗ - таймер)
    if (element.classList.contains('revealed')) return;

    // Открываем
    element.classList.remove('spoiler');
    element.classList.add('revealed');

    // Таймер на 10 секунд
    setTimeout(() => {
        // Проверяем, существует ли еще элемент (вдруг переключили режим)
        if (element && element.classList.contains('revealed')) {
            element.classList.remove('revealed');
            element.classList.add('spoiler');
        }
    }, 10000);
}

// --- Рендеринг списка ---

function renderList() {
    const container = document.getElementById('listContainer');
    updateCount();
    container.innerHTML = '';

    if (database.length === 0) {
        container.innerHTML = '<div class="text-center text-muted py-5 border rounded bg-light">Список пуст.</div>';
        return;
    }

    database.forEach(topic => {
        const card = document.createElement('div');
        card.className = 'task-card';
        
        // Генерация HTML для вариаций
        let variationsHtml = '';
        
        topic.variations.forEach((v, idx) => {
            // Формирование ответов
            const answersBadges = v.answers.map(a => {
                if (isEditMode) {
                    // Режим редактирования: просто текст
                    return `<span class="answer-badge">${a}</span>`;
                } else {
                    // Режим просмотра: скрытый текст (спойлер) с кликом
                    return `<span class="answer-badge spoiler" onclick="toggleAnswer(this)">${a}</span>`;
                }
            }).join('');
            
            const deleteBtn = isEditMode 
                ? `<div class="text-end mb-2"><button class="btn btn-sm text-danger p-0" onclick="deleteVariation(${topic.id}, ${idx})"><i class="bi bi-x-lg"></i></button></div>` 
                : '';

            // Условный вывод заголовка "Ответы:"
            const answersLabel = isEditMode 
                ? `<div class="text-muted small mt-2">Ответы: ${answersBadges}</div>`
                : `<div class="mt-2">${answersBadges}</div>`;

            variationsHtml += `
                <div class="variation-item">
                    ${deleteBtn}
                    <div style="white-space: pre-line; font-size: 1.1rem; font-weight: 500; margin-bottom: 8px;">${v.start}</div>
                    ${answersLabel}
                </div>
            `;
        });

        // Контейнер для вариаций
        const variationsContainerClass = isEditMode ? 'variations-list' : 'variations-grid';

        // Кнопки управления темой
        const topicControls = isEditMode 
            ? `<div>
                <button class="btn btn-sm btn-success me-2" onclick="openAddVariationModal(${topic.id})"><i class="bi bi-plus-lg"></i> Вариация</button>
                <button class="btn btn-sm btn-outline-danger" onclick="deleteTopic(${topic.id})"><i class="bi bi-trash"></i></button>
               </div>`
            : '';

        card.innerHTML = `
            <div class="task-header">
                <span class="task-title">${topic.title} <span class="badge bg-light text-dark border">${topic.variations.length}</span></span>
                ${topicControls}
            </div>
            <div class="${variationsContainerClass}">${variationsHtml}</div>
        `;
        container.appendChild(card);
    });
}

function updateCount() {
    document.getElementById('count').innerText = database.length;
}

// --- Утилиты ---

function clearList() {
    if(confirm('Удалить ВСЕ задания?')) {
        database = [];
        renderList();
    }
}

function downloadJSON() {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(database, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "farmax_contest_v2.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
}

function uploadJSON(input) {
    const file = input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const json = JSON.parse(e.target.result);
            if (Array.isArray(json)) {
                database = json;
                renderList();
                alert('База успешно загружена!');
            } else {
                alert('Неверный формат файла');
            }
        } catch (err) {
            alert('Ошибка чтения JSON');
        }
    };
    reader.readAsText(file);
}

// --- ПЕЧАТЬ ---

function printTasks() {
    if (database.length === 0) {
        alert('Список пуст!');
        return;
    }

    const printArea = document.getElementById('printArea');
    printArea.innerHTML = '';

    const logoSvg = window.getFarmaxLogoSVG ? window.getFarmaxLogoSVG(300) : '';

    // Формируем данные для печати
    // Проходим по всем темам по порядку (как в базе)
    const printData = database.map(topic => {
        const vars = topic.variations;
        
        // Выбираем случайную вариацию для Команды 1
        const idx1 = Math.floor(Math.random() * vars.length);
        const var1 = vars[idx1];

        // Выбираем случайную вариацию для Команды 2
        let idx2 = Math.floor(Math.random() * vars.length);
        
        // Если вариаций больше одной, стараемся выбрать другую для второй команды
        if (vars.length > 1) {
            // Простая защита от бесконечного цикла, хотя при length > 1 он невозможен
            let attempts = 0;
            while (idx2 === idx1 && attempts < 10) {
                idx2 = Math.floor(Math.random() * vars.length);
                attempts++;
            }
        }
        const var2 = vars[idx2];

        return {
            title: topic.title,
            t1: var1,
            t2: var2
        };
    });

    let finalHtml = '';

    const pageHeader = (teamName) => `
        <div class="team-header">
            <div class="mb-3">${logoSvg}</div>
            <h1>Задания для ${teamName}</h1>
        </div>
    `;

    // --- Лист Команды 1 ---
    finalHtml += `<div class="print-page">${pageHeader('КОМАНДЫ №1')}`;
    printData.forEach((item, i) => {
        finalHtml += `<div class="team-task-item">
            <div class="team-task-title">Задание ${i+1}: ${item.title}</div>
            <div class="team-task-text">${item.t1.start.replace(/\n/g, '<br>')}...</div>
        </div>`;
    });
    finalHtml += `</div>`;

    // --- Лист Команды 2 ---
    finalHtml += `<div class="print-page">${pageHeader('КОМАНДЫ №2')}`;
    printData.forEach((item, i) => {
        finalHtml += `<div class="team-task-item">
            <div class="team-task-title">Задание ${i+1}: ${item.title}</div>
            <div class="team-task-text">${item.t2.start.replace(/\n/g, '<br>')}...</div>
        </div>`;
    });
    finalHtml += `</div>`;

    // --- Лист Ведущего (Сравнение) ---
    finalHtml += `<div class="print-page">
        <div class="team-header">
            <div class="mb-2">${window.getFarmaxLogoSVG ? window.getFarmaxLogoSVG(200) : ''}</div>
            <h3>Лист Ведущего (Ответы)</h3>
        </div>
        <div class="host-block">`;
    
    printData.forEach((item, i) => {
        const answers1 = item.t1.answers.map(a => `<li>${a}</li>`).join('');
        const answers2 = item.t2.answers.map(a => `<li>${a}</li>`).join('');

        finalHtml += `
        <div style="page-break-inside: avoid;">
            <div class="host-topic-header">№${i+1} ${item.title}</div>
            <div class="host-row">
                <div class="host-col">
                    <div class="host-team-label">Команда 1</div>
                    <div class="host-question">${item.t1.start.replace(/\n/g, ' / ')}</div>
                    <ul class="host-answers-list">${answers1}</ul>
                </div>
                <div class="host-col">
                    <div class="host-team-label">Команда 2</div>
                    <div class="host-question">${item.t2.start.replace(/\n/g, ' / ')}</div>
                    <ul class="host-answers-list">${answers2}</ul>
                </div>
            </div>
        </div>`;
    });
    
    finalHtml += `</div></div>`;

    printArea.innerHTML = finalHtml;
    window.print();
}