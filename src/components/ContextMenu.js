// src/components/ContextMenu.js
import React, { useState, useRef } from 'react';
import { ChevronRight } from 'lucide-react';

const ContextMenuItem = ({ item, hideMenu }) => {
    const [isSubmenuOpen, setIsSubmenuOpen] = useState(false);
    const timeoutRef = useRef(null);

    const handleMouseEnter = () => {
        if (item.submenu) {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
            setIsSubmenuOpen(true);
        }
    };

    const handleMouseLeave = () => {
        if (item.submenu) {
            timeoutRef.current = setTimeout(() => {
                setIsSubmenuOpen(false);
            }, 150); // Невелика затримка, щоб встигнути перейти на підменю
        }
    };

    const handleItemClick = (e, onClick) => {
        e.stopPropagation();
        if (onClick) {
            onClick();
        }
        if (!item.submenu) {
            hideMenu();
        }
    };

    const Icon = item.icon;

    if (item.type === 'separator') {
        return <li className="h-px bg-outline-variant my-1"></li>;
    }

    return (
        <li 
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            className="relative"
        >
            <button
                onClick={(e) => handleItemClick(e, item.onClick)}
                disabled={item.disabled}
                className={`w-full text-left px-3 py-1.5 rounded-md text-sm flex items-center gap-3 transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                  item.destructive
                    ? 'text-danger hover:bg-danger/10'
                    : 'text-text-primary hover:bg-primary/10 hover:text-primary'
                }`}
            >
                {Icon && <Icon size={16} className="shrink-0" />}
                <span className="flex-grow">{item.label}</span>
                {item.submenu && <ChevronRight size={16} />}
            </button>
            {item.submenu && isSubmenuOpen && (
                <div className="absolute left-full top-0 -mt-1 ml-1 bg-surface border border-outline-variant rounded-lg shadow-2xl w-56">
                    <ul className="p-1">
                        {item.submenu.map((subItem, subIndex) => (
                            <ContextMenuItem key={subIndex} item={subItem} hideMenu={hideMenu} />
                        ))}
                    </ul>
                </div>
            )}
        </li>
    );
};

const ContextMenu = ({ menu, hideMenu }) => {
  if (!menu.isOpen) {
    return null;
  }

  const { x, y } = menu.position;
  const style = { top: `${y}px`, left: `${x}px` };

  return (
    <div
      style={style}
      className="fixed bg-surface border border-outline-variant rounded-lg shadow-2xl z-[1000] w-56 animate-scale-in origin-top-left"
    >
      <ul className="p-1">
        {menu.items.map((item, index) => (
          <ContextMenuItem key={index} item={item} hideMenu={hideMenu} />
        ))}
      </ul>
    </div>
  );
};

export default ContextMenu;
