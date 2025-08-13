// src/utils/themeUtils.js

/**
 * Розбирає HSL рядок на масив чисел [h, s, l].
 * @param {string} hslString - Рядок HSL, наприклад "221 83% 53%".
 * @returns {number[]} Масив [h, s, l].
 */
const parseHsl = (hslString) => {
    if (!hslString) return [221, 83, 53]; // Повертаємо базовий синій, якщо немає значення
    return hslString.match(/\d+(\.\d+)?/g).map(Number);
};

/**
 * Генерує повну палітру Material 3 на основі основного кольору та режиму.
 * @param {string} primaryHslString - Основний колір в форматі HSL "h s% l%".
 * @param {'light' | 'dark'} mode - Режим теми.
 * @returns {object} Об'єкт з повною палітрою кольорів.
 */
export const generatePalette = (primaryHslString, mode) => {
    const [h, s] = parseHsl(primaryHslString);
    const isDark = mode === 'dark';

    // Генерація відтінків для стану (hover, focus, active)
    const stateLayers = {
        hover: isDark ? '8%' : '8%',
        focus: isDark ? '12%' : '10%',
        pressed: isDark ? '12%' : '10%',
    };

    return {
        primary: `${h} ${s}% ${isDark ? '80%' : '40%'}`,
        onPrimary: `${h} ${s}% ${isDark ? '20%' : '100%'}`,
        primaryContainer: `${h} ${s}% ${isDark ? '30%' : '90%'}`,
        onPrimaryContainer: `${h} ${s}% ${isDark ? '90%' : '10%'}`,
        
        secondary: `${h} ${s-10}% ${isDark ? '80%' : '40%'}`,
        onSecondary: `${h} ${s-10}% ${isDark ? '20%' : '100%'}`,
        secondaryContainer: `${h} ${s-10}% ${isDark ? '30%' : '90%'}`,
        onSecondaryContainer: `${h} ${s-10}% ${isDark ? '90%' : '10%'}`,

        tertiary: `${h+60} ${s}% ${isDark ? '80%' : '40%'}`,
        onTertiary: `${h+60} ${s}% ${isDark ? '20%' : '100%'}`,
        tertiaryContainer: `${h+60} ${s}% ${isDark ? '30%' : '90%'}`,
        onTertiaryContainer: `${h+60} ${s}% ${isDark ? '90%' : '10%'}`,
        
        error: `0 84% ${isDark ? '80%' : '40%'}`,
        onError: `0 84% ${isDark ? '20%' : '100%'}`,
        errorContainer: `0 84% ${isDark ? '30%' : '90%'}`,
        onErrorContainer: `0 84% ${isDark ? '90%' : '10%'}`,

        background: `${h} ${s-20}% ${isDark ? '6%' : '98%'}`,
        onBackground: `${h} ${s-20}% ${isDark ? '90%' : '10%'}`,
        
        surface: `${h} ${s-20}% ${isDark ? '10%' : '95%'}`,
        onSurface: `${h} ${s-20}% ${isDark ? '90%' : '10%'}`,
        
        surfaceVariant: `${h} ${s-15}% ${isDark ? '30%' : '90%'}`,
        onSurfaceVariant: `${h} ${s-15}% ${isDark ? '80%' : '30%'}`,

        outline: `${h} ${s-20}% ${isDark ? '60%' : '50%'}`,
        outlineVariant: `${h} ${s-20}% ${isDark ? '30%' : '80%'}`,

        // Додаткові кольори поверхні для більшої гнучкості
        surfaceDim: `${h} ${s-20}% ${isDark ? '6%' : '87%'}`,
        surfaceBright: `${h} ${s-20}% ${isDark ? '24%' : '98%'}`,
        surfaceContainerLowest: `${h} ${s-20}% ${isDark ? '4%' : '100%'}`,
        surfaceContainerLow: `${h} ${s-20}% ${isDark ? '10%' : '94%'}`,
        surfaceContainer: `${h} ${s-20}% ${isDark ? '12%' : '92%'}`,
        surfaceContainerHigh: `${h} ${s-20}% ${isDark ? '17%' : '89%'}`,
        surfaceContainerHighest: `${h} ${s-20}% ${isDark ? '22%' : '87%'}`,

        // Відтінки для станів
        stateLayers: stateLayers
    };
};

/**
 * Застосовує палітру до CSS змінних в :root.
 * @param {object} palette - Об'єкт палітри.
 */
export const applyPaletteToDOM = (palette) => {
    for (const key in palette) {
        if (key !== 'stateLayers') {
            document.documentElement.style.setProperty(`--color-${key}`, palette[key]);
        } else {
            for (const state in palette.stateLayers) {
                document.documentElement.style.setProperty(`--state-${state}-opacity`, palette.stateLayers[state]);
            }
        }
    }
};

/**
 * Повертає список попередньо визначених основних кольорів.
 * @returns {Array<object>} Масив об'єктів кольорів.
 */
export const getPredefinedColors = () => [
    { name: 'Базовий синій', value: '221 83% 53%' },
    { name: 'Індиго', value: '240 60% 60%' },
    { name: 'Фіолетовий', value: '262 83% 58%' },
    { name: 'Рожевий', value: '340 82% 52%' },
    { name: 'Червоний', value: '0 84% 60%' },
    { name: 'Помаранчевий', value: '25 95% 53%' },
    { name: 'Зелений', value: '142 76% 36%' },
    { name: 'Бірюзовий', value: '170 80% 40%' },
];

/**
 * Створює об'єкт теми за замовчуванням.
 * @returns {object} Об'єкт теми.
 */
export const createDefaultTheme = () => {
    const mode = 'dark';
    const palette = generatePalette('221 83% 53%', mode);
    return { mode, palette };
};

/**
 * Генерує кольори для статусів на основі базових відтінків.
 * @returns {object} Об'єкт з кольорами для світлої та темної теми.
 */
export const getDefaultStatusColors = () => {
    const base = {
      'Прийнято': '185 85% 55%',
      'В ремонті': '210 85% 60%',
      'Очікує запчастини': '40 90% 60%',
      'Готово до видачі': '145 70% 55%',
      'Видано': '220 15% 55%',
      'Відмова': '0 85% 60%',
      'Не підлягає ремонту': '340 80% 65%',
    };

    const generateModeColors = (isDark) => Object.fromEntries(
        Object.entries(base).map(([status, hsl]) => {
            const [h, s] = parseHsl(hsl);
            return [status, { 
                textColor: `${h} ${s}% ${isDark ? '80%' : '30%'}`,
                bgColor: `${h} ${s}% ${isDark ? '30%' : '90%'}`,
                bgOpacity: isDark ? 0.15 : 0.5,
            }];
        })
    );

    return {
      dark: generateModeColors(true),
      light: generateModeColors(false),
    };
};
