// Глобальные переменные
let database = [];
let modalInstance = null;

// Данные по умолчанию
const defaultData = [
    {
        id: 1,
        title: "Про Фармавит",
        variations: [
            { start: "Попугай наш загрустил,\nКрылья на пол опустил.\nФармавит подсыпал в корм —", answers: ["Он теперь орет как шторм!", "Стал он бодрым сверх всех норм!"] },
            { start: "Фармавит для кошечек,\nДля псов и попугаев,\nЧтоб блестела шерстка их", answers: ["И не было печалей!", "Требует тройных излишков!"] }
        ]
    },
    {
        id: 2,
        title: "Про Биогель",
        variations: [
            { start: "Чтобы выросли надои\nИ здоровым было стадо,\nБиогель даем коровам —", answers: ["Им вкусняшку эту надо!", "Это лучшая награда!"] },
            { start: "Мы в 'Фармаксе' трудимся,\nПродукты создаем,\nБиогель для коровушек", answers: ["С любовью раздаем!", "Фермерам мы продаем!"] }
        ]
    },
    {
        id: 3,
        title: "Про Технолога",
        variations: [
            { start: "Наш технолог — просто маг,\nЗнает каждый верный шаг.\nСмешал кремы и раствор —", answers: ["Произвел в цеху фурор!", "Вызвал общий разговор!"] },
            { start: "Валидация и СОПы,\nИ маршрутный лист в руках.\nВ документах он как рыба —", answers: ["Не витает в облаках!", "Держит нас в стальных тисках!"] }
        ]
    },
    {
        id: 4,
        title: "Про Снабжение",
        variations: [
            { start: "Наш отдел снабженья — ас,\nВсё достанет он для нас.\nХоть субстанцию, хоть тубу —", answers: ["Чтоб не вылететь в трубу!", "И жене в подарок шубу!"] }
        ]
    }
];

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    modalInstance = new bootstrap.Modal(document.getElementById('addVariationModal'));
    
    // Рендерим логотипы на странице
    if (window.renderLogos) window.renderLogos();

    // Устанавливаем фавиконку (логотип во вкладке)
    if (window.setDynamicFavicon) window.setDynamicFavicon();
    
    // Обновляем счетчик
    updateCount();
});

// --- Функции интерфейса ---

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
    
    // Очистка формы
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
        
        let variationsHtml = '';
        topic.variations.forEach((v, idx) => {
            const answersBadges = v.answers.map(a => `<span class="answer-badge">${a}</span>`).join('');
            variationsHtml += `
                <div class="variation-item">
                    <div class="d-flex justify-content-between">
                        <div style="white-space: pre-line; font-size: 0.95rem;">${v.start}</div>
                        <button class="btn btn-sm text-danger" onclick="deleteVariation(${topic.id}, ${idx})"><i class="bi bi-x-lg"></i></button>
                    </div>
                    <div class="mt-2 text-muted small">Ответы: ${answersBadges}</div>
                </div>
            `;
        });

        card.innerHTML = `
            <div class="task-header">
                <span class="task-title">${topic.title} <span class="badge bg-light text-dark border">${topic.variations.length} вар.</span></span>
                <div>
                    <button class="btn btn-sm btn-success me-2" onclick="openAddVariationModal(${topic.id})"><i class="bi bi-plus-lg"></i> Вариация</button>
                    <button class="btn btn-sm btn-outline-danger" onclick="deleteTopic(${topic.id})"><i class="bi bi-trash"></i></button>
                </div>
            </div>
            <div>${variationsHtml}</div>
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

function loadDefaultData() {
    if(database.length > 0 && !confirm('Добавить примеры к текущему списку?')) return;
    const newItems = JSON.parse(JSON.stringify(defaultData)).map(item => {
        item.id = Date.now() + Math.random();
        return item;
    });
    database = [...database, ...newItems];
    renderList();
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

function changeBackground(input) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function (e) {
            document.body.style.backgroundImage = `url('${e.target.result}')`;
        }
        reader.readAsDataURL(input.files[0]);
    }
}

// --- ПЕЧАТЬ ---

function printTasks() {
    if (database.length === 0) {
        alert('Список пуст!');
        return;
    }

    const printArea = document.getElementById('printArea');
    printArea.innerHTML = '';

    // Получаем SVG логотипа для печати
    const logoSvg = window.getFarmaxLogoSVG ? window.getFarmaxLogoSVG(300) : '';

    // 1. Перемешиваем ТЕМЫ
    const shuffledTopics = [...database].sort(() => 0.5 - Math.random());
    
    // 2. Делим на команды
    const mid = Math.ceil(shuffledTopics.length / 2);
    const team1Topics = shuffledTopics.slice(0, mid);
    const team2Topics = shuffledTopics.slice(mid);

    // Фиксируем случайный выбор вариаций
    const team1Data = team1Topics.map(t => ({
        title: t.title,
        variation: t.variations[Math.floor(Math.random() * t.variations.length)]
    }));
    
    const team2Data = team2Topics.map(t => ({
        title: t.title,
        variation: t.variations[Math.floor(Math.random() * t.variations.length)]
    }));

    let finalHtml = '';

    // Шаблон шапки страницы
    const pageHeader = (teamName) => `
        <div class="team-header">
            <div class="mb-3">${logoSvg}</div>
            <h1>Задания для ${teamName}</h1>
        </div>
    `;

    // Лист 1
    finalHtml += `<div class="print-page">${pageHeader('КОМАНДЫ №1')}`;
    team1Data.forEach((item, i) => {
        finalHtml += `<div class="team-task-item">
            <div class="team-task-title">Задание ${i+1}: ${item.title}</div>
            <div class="team-task-text">${item.variation.start.replace(/\n/g, '<br>')}...</div>
        </div>`;
    });
    finalHtml += `</div>`;

    // Лист 2
    finalHtml += `<div class="print-page">${pageHeader('КОМАНДЫ №2')}`;
    team2Data.forEach((item, i) => {
        finalHtml += `<div class="team-task-item">
            <div class="team-task-title">Задание ${i+1}: ${item.title}</div>
            <div class="team-task-text">${item.variation.start.replace(/\n/g, '<br>')}...</div>
        </div>`;
    });
    finalHtml += `</div>`;

    // Лист Ведущего
    finalHtml += `<div class="print-page">
        <div class="team-header">
            <div class="mb-2">${window.getFarmaxLogoSVG ? window.getFarmaxLogoSVG(200) : ''}</div>
            <h3>Лист Ведущего (Ответы)</h3>
        </div>
        <div class="host-block">`;
    
    finalHtml += `<h5 class="mb-3 border-bottom">Блок Команды 1</h5>`;
    team1Data.forEach((item, i) => {
        let answersLi = item.variation.answers.map(a => `<li>${a}</li>`).join('');
        finalHtml += `<div class="host-item">
            <div class="host-title">№${i+1} ${item.title}</div>
            <div class="host-question">${item.variation.start.replace(/\n/g, ' / ')}</div>
            <ul class="host-answers-list">${answersLi}</ul>
        </div>`;
    });

    finalHtml += `<h5 class="mt-4 mb-3 border-bottom">Блок Команды 2</h5>`;
    team2Data.forEach((item, i) => {
        let answersLi = item.variation.answers.map(a => `<li>${a}</li>`).join('');
        finalHtml += `<div class="host-item">
            <div class="host-title">№${i+1} ${item.title}</div>
            <div class="host-question">${item.variation.start.replace(/\n/g, ' / ')}</div>
            <ul class="host-answers-list">${answersLi}</ul>
        </div>`;
    });
    
    finalHtml += `</div></div>`;

    printArea.innerHTML = finalHtml;
    window.print();
}