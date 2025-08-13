// src/components/FilterDialog.js
import React from 'react';
import { Undo2, Filter as FilterIcon } from 'lucide-react';
import ActionButton from './ActionButton';
import StyledInput from './StyledInput';
import StyledSelect from './StyledSelect';
import Modal from './Modal';
import { orderStatuses } from '../constants';

const FilterDialog = ({ isOpen, onClose, predefinedValues, clients, filters, setFilters, onApplyFilters, onResetFilters }) => {
  if (!isOpen) return null;

  const handleFilterChange = (key, value) => setFilters(prev => ({ ...prev, [key]: value }));

  return (
    <Modal
        isOpen={isOpen}
        onClose={onClose}
        title="Фільтри замовлень"
        size="max-w-md"
        footer={
            <>
                <ActionButton icon={Undo2} text="Скинути" onClick={onResetFilters} variant="secondary" />
                <ActionButton icon={FilterIcon} text="Застосувати" onClick={onApplyFilters} variant="primary" />
            </>
        }
    >
        <div className="flex flex-col space-y-4">
          <div className="flex space-x-4">
            <StyledInput label="Від дати" type="date" value={filters.dateFrom} onChange={(e) => handleFilterChange('dateFrom', e.target.value)} />
            <StyledInput label="До дати" type="date" value={filters.dateTo} onChange={(e) => handleFilterChange('dateTo', e.target.value)} />
          </div>
          <StyledSelect label="Модель" value={filters.model} onChange={(e) => handleFilterChange('model', e.target.value)}>
              <option value="">Усі моделі</option>
              {predefinedValues.model?.map(m => <option key={m} value={m}>{m}</option>)}
          </StyledSelect>
          <StyledSelect label="Статус" value={filters.status} onChange={(e) => handleFilterChange('status', e.target.value)}>
              <option value="">Усі статуси</option>
              {orderStatuses.map(s => <option key={s} value={s}>{s}</option>)}
          </StyledSelect>
          <StyledSelect label="Клієнт" value={filters.client} onChange={(e) => handleFilterChange('client', e.target.value)}>
              <option value="">Усі клієнти</option>
              {clients.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
          </StyledSelect>
        </div>
    </Modal>
  );
};

export default FilterDialog;