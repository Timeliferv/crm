// src/helpers.js
import React from 'react';

export const formatCurrency = (amount) => {
  if (typeof amount !== 'number' || isNaN(amount)) return '0,00 ₴';
  return new Intl.NumberFormat('uk-UA', { style: 'currency', currency: 'UAH' }).format(amount);
};

/**
 * Повертає кольори для статусу замовлення на основі поточної теми.
 * @param {string} status - Назва статусу.
 * @param {object} statusColors - Об'єкт з конфігурацією кольорів.
 * @param {'light' | 'dark'} theme - Поточна тема.
 * @returns {{textColor: string, dotColor: string, backgroundColor: string, rawHsl: string}} - Об'єкт з HSL кольорами.
 */
export const getStatusStyles = (status, statusColors, theme) => {
  const safeTheme = (statusColors && statusColors[theme]) ? theme : 'dark';
  const colorsForTheme = (statusColors && statusColors[safeTheme]) ? statusColors[safeTheme] : {};
  const colorConfig = colorsForTheme[status];

  if (colorConfig && colorConfig.textColor) {
    const textColorHsl = colorConfig.textColor;
    const bgColorHsl = colorConfig.bgColor || textColorHsl;
    const bgOpacity = colorConfig.bgOpacity ?? 0.1;
    return {
      textColor: `hsl(${textColorHsl})`,
      dotColor: `hsl(${textColorHsl})`,
      backgroundColor: `hsla(${bgColorHsl.replace(/ /g, ', ')}, ${bgOpacity})`,
      rawHsl: textColorHsl,
    };
  }
  
  const fallbackHsl = '220 15% 55%';
  return { 
    textColor: `hsl(${fallbackHsl})`, 
    dotColor: `hsl(${fallbackHsl})`, 
    backgroundColor: `hsla(220, 15%, 55%, 0.1)`,
    rawHsl: fallbackHsl 
  };
};


export const highlightText = (text, searchTerm) => {
  if (!searchTerm || !text) return text;
  const parts = String(text).split(new RegExp(`(${searchTerm})`, 'gi'));
  return (
    <span>
      {parts.map((part, i) =>
        part.toLowerCase() === searchTerm.toLowerCase() ? (
          <mark key={i} className="bg-primary/30 text-inherit rounded-sm">
            {part}
          </mark>
        ) : (
          part
        )
      )}
    </span>
  );
};

export const formatFirebaseTimestamp = (timestamp) => {
    if (!timestamp) return new Date().toISOString().split('T')[0];
    if (timestamp instanceof Date) return timestamp.toISOString().split('T')[0];
    if (timestamp.toDate) return timestamp.toDate().toISOString().split('T')[0];
    return new Date().toISOString().split('T')[0];
};

export const generateActContent = (order, type, profile, template) => {
    if (!order || !profile || !template) return '';

    let content = template;
    const replacements = {
        'profile.name': profile.name || '',
        'profile.address': profile.address || '',
        'profile.phone': profile.phone || '',
        'order.order_num': order.order_num || '',
        'order.created_at': order.created_at ? new Date(order.created_at).toLocaleDateString('uk-UA') : '',
        'order.client': order.client || '',
        'order.phone': order.phone || (order.phones && order.phones.join(', ')) || '',
        'order.manufacturer': order.manufacturer || '',
        'order.model': order.model || '',
        'order.serial_number': order.serial_number || 'N/A',
        'order.imei': order.imei || 'N/A',
        'order.issue_description': order.issue_description || '',
        'order.repair_actions': order.repair_actions || 'Діагностика',
        'order.cost': formatCurrency(order.cost || 0),
        'order.warranty_period': order.warranty_period || 14,
    };

    for (const [key, value] of Object.entries(replacements)) {
        content = content.replace(new RegExp(`{{${key}}}`, 'g'), value);
    }
    
    return content;
};

export function hexToHsl(hex) {
    if (!hex) return '0 0% 0%';
    const result = /^#?([a-f\\d]{2})([a-f\\d]{2})([a-f\\d]{2})$/i.exec(hex);
    if (!result) return '0 0% 0%';
    let r = parseInt(result[1], 16) / 255;
    let g = parseInt(result[2], 16) / 255;
    let b = parseInt(result[3], 16) / 255;
    let cmin = Math.min(r,g,b), cmax = Math.max(r,g,b), delta = cmax - cmin, h = 0, s = 0, l = 0;
    if (delta === 0) h = 0;
    else if (cmax === r) h = ((g - b) / delta) % 6;
    else if (cmax === g) h = (b - r) / delta + 2;
    else h = (r - g) / delta + 4;
    h = Math.round(h * 60);
    if (h < 0) h += 360;
    l = (cmax + cmin) / 2;
    s = delta === 0 ? 0 : delta / (1 - Math.abs(2 * l - 1));
    s = +(s * 100).toFixed(1);
    l = +(l * 100).toFixed(1);
    return `${h} ${s}% ${l}%`;
}

export function hslToHex(hslString) {
    if (!hslString) return '#000000';
    const [h, s, l] = hslString.replace(/%/g, '').split(' ').map(Number);
    const sNorm = s / 100;
    const lNorm = l / 100;
    let c = (1 - Math.abs(2 * lNorm - 1)) * sNorm,
        x = c * (1 - Math.abs((h / 60) % 2 - 1)),
        m = lNorm - c/2,
        r = 0,
        g = 0,
        b = 0;
    if (0 <= h && h < 60) { r = c; g = x; b = 0; }
    else if (60 <= h && h < 120) { r = x; g = c; b = 0; }
    else if (120 <= h && h < 180) { r = 0; g = c; b = x; }
    else if (180 <= h && h < 240) { r = 0; g = x; b = c; }
    else if (240 <= h && h < 300) { r = x; g = 0; b = c; }
    else if (300 <= h && h < 360) { r = c; g = 0; b = x; }
    r = Math.round((r + m) * 255).toString(16);
    g = Math.round((g + m) * 255).toString(16);
    b = Math.round((b + m) * 255).toString(16);
    if (r.length === 1) r = '0' + r;
    if (g.length === 1) g = '0' + g;
    if (b.length === 1) b = '0' + b;
    return `#${r}${g}${b}`;
}
