// src/components/ConfirmationDialog.js
import React from 'react';
import ActionButton from './ActionButton';
import { useAppContext } from '../context/AppContext';
import Modal from './Modal';

const ConfirmationDialog = () => {
    const { dialogs } = useAppContext();
    const { isOpen, message, onConfirm, onCancel } = dialogs.confirm;

    if (!isOpen) return null;

    return (
        <Modal
            isOpen={isOpen}
            onClose={onCancel}
            title="Підтвердження дії"
            size="max-w-sm"
            footer={
                <>
                    <ActionButton text="Скасувати" onClick={onCancel} variant="tonal" />
                    <ActionButton text="Підтвердити" onClick={onConfirm} variant="filled" />
                </>
            }
        >
            <p className="text-onSurfaceVariant text-center text-lg">{message}</p>
        </Modal>
    );
};

export default ConfirmationDialog;
