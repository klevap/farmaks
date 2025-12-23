/**
 * Генератор логотипа ФАРМАКС (Monolith Shape + Big Text)
 * Синий крест теперь является единой фигурой без стыков.
 */

function getFarmaxLogoSVG(width = 200, showText = true) {
    // Пропорции (широкий viewBox для крупного текста)
    const viewBoxWidth = showText ? 600 : 100; 
    const viewBoxHeight = 100;
    
    // Цвета бренда
    const blue = "#3661ab";  // Медицинский синий
    const green = "#198754"; // Био-зеленый
    const dark = "#2c3e50";  // Строгий темный для текста

    // Иконка:
    // Синяя часть теперь отрисовывается одной линией (path), обходящей весь контур.
    // Это убирает белые полосы на стыках прямоугольников.
    const iconSvg = `
        <g>
            <!-- ЕДИНАЯ СИНЯЯ ФИГУРА -->
            <!-- Обход контура: Верх-Центр -> Вниз до левого рукава -> Левый рукав -> Низ -> Правый рукав -> Верх -->
            <path d="
                M 35 10   
                L 35 35   
                L 10 35   
                L 10 65   
                L 35 65   
                L 35 90   
                L 65 90   
                L 65 65   
                L 90 65   
                L 90 35   
                L 65 35   
                L 65 10   
                Z" 
            fill="${blue}" />

            <!-- Акцентный элемент (зеленый) - остается отдельным для цвета -->
            <path d="M70 10 L95 10 L95 30 L70 10 Z" fill="${green}" />
            <rect x="70" y="15" width="20" height="15" fill="${green}" opacity="0.8" />
        </g>
    `;

    // Текст (Крупный, как в предыдущей версии)
    const textSvg = showText ? `
        <text x="115" y="52" 
              font-family="'Segoe UI', Roboto, Helvetica, Arial, sans-serif" 
              font-weight="800" 
              font-size="72" 
              fill="${dark}" 
              dominant-baseline="middle"
              letter-spacing="1">ФАРМАКС</text>
        
        <text x="118" y="88" 
              font-family="'Segoe UI', Roboto, Helvetica, Arial, sans-serif" 
              font-weight="500" 
              font-size="18" 
              fill="#6c757d" 
              letter-spacing="1.5"
              text-transform="uppercase">Научно-производственное предприятие</text>
    ` : '';

    return `
        <svg width="${width}" height="${width * (viewBoxHeight / viewBoxWidth)}" viewBox="0 0 ${viewBoxWidth} ${viewBoxHeight}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMinYMid meet">
            ${iconSvg}
            ${textSvg}
        </svg>
    `;
}

// Функция для вставки логотипа в HTML
function renderLogos() {
    const placeholders = document.querySelectorAll('.farmax-logo-placeholder');
    placeholders.forEach(el => {
        const width = el.dataset.width || 300;
        const noText = el.dataset.notext === "true";
        el.innerHTML = getFarmaxLogoSVG(width, !noText);
    });
}

// Функция для установки фавиконки
function setDynamicFavicon() {
    const svgString = getFarmaxLogoSVG(64, false);
    const encodedSvg = encodeURIComponent(svgString)
        .replace(/'/g, '%27')
        .replace(/"/g, '%22');
    
    const dataUri = `data:image/svg+xml,${encodedSvg}`;

    let link = document.querySelector("link[rel~='icon']");
    if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
    }
    link.href = dataUri;
}

// Экспорт
window.getFarmaxLogoSVG = getFarmaxLogoSVG;
window.renderLogos = renderLogos;
window.setDynamicFavicon = setDynamicFavicon;