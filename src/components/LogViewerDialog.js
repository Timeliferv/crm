// src/components/LogViewerDialog.js
import React from 'react';
import { useAppContext } from '../context/AppContext';
import Modal from './Modal';

const LogViewerDialog = ({ logs }) => {
    const { dialogs, closeDialog } = useAppContext();
    const { isOpen } = dialogs.logViewer;

    if (!isOpen) return null;

    return (
        <Modal
            isOpen={isOpen}
            onClose={() => closeDialog('logViewer')}
            title="Журнал дій"
            size="max-w-3xl"
        >
            <div className="text-sm max-h-[60vh] overflow-y-auto">
                {logs && logs.length > 0 ? (
                <table className="min-w-full">
                    <thead className="sticky top-0 bg-surface/80 backdrop-blur-sm">
                        <tr>
                            <th className="py-2 text-left text-xs font-semibold uppercase text-text-secondary">Час</th>
                            <th className="py-2 text-left text-xs font-semibold uppercase text-text-secondary">Дія</th>
                            <th className="py-2 text-left text-xs font-semibold uppercase text-text-secondary">Деталі</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {logs.map(log => (
                            <tr key={log.id}>
                                <td className="py-2 whitespace-nowrap text-text-secondary">{log.timestamp?.toDate ? new Date(log.timestamp.toDate()).toLocaleString() : ''}</td>
                                <td className="py-2 whitespace-nowrap text-text-primary">{log.action}</td>
                                <td className="py-2 text-text-secondary">{log.details}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                ) : (
                <p className="text-center text-text-secondary py-8">Журнал дій порожній.</p>
                )}
            </div>
        </Modal>
    );
}

export default LogViewerDialog;