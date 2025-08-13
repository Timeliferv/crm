// src/components/ActViewerDialog.js
import React from 'react';
import { Printer } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import Modal from './Modal';
import ActionButton from './ActionButton';

const ActViewerDialog = () => {
  const { dialogs, closeDialog } = useAppContext();
  const { isOpen, title, content } = dialogs.actViewer;

  if (!isOpen) return null;

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(content);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  return (
    <Modal
        isOpen={isOpen}
        onClose={() => closeDialog('actViewer')}
        title={title}
        size="max-w-3xl"
        footer={
            <ActionButton icon={Printer} text="Друк" onClick={handlePrint} variant="primary" />
        }
    >
        <div className="bg-white text-black p-4 rounded-lg">
          <div dangerouslySetInnerHTML={{ __html: content }} />
        </div>
    </Modal>
  );
};

export default ActViewerDialog;