// src/screens/LogScreen.js
import React, { useState, useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import StyledInput from '../components/StyledInput';
import { History } from 'lucide-react';
import Loader from '../components/Loader';

const LogScreen = () => {
    const { logs, dataLoading } = useAppContext();
    const [searchTerm, setSearchTerm] = useState('');
    const [filters, setFilters] = useState({ user: '', dateFrom: '', dateTo: '' });

    const uniqueUsers = useMemo(() => {
        if (!logs) return [];
        const users = new Set(logs.map(log => log.user));
        return Array.from(users).sort();
    }, [logs]);

    const filteredLogs = useMemo(() => {
        if (!logs) return [];
        return logs.filter(log => {
            const lowerSearchTerm = searchTerm.toLowerCase();
            const logDate = log.timestamp;

            const matchesSearch = (
                log.action.toLowerCase().includes(lowerSearchTerm) ||
                (log.details && log.details.toLowerCase().includes(lowerSearchTerm)) ||
                log.user.toLowerCase().includes(lowerSearchTerm)
            );

            const matchesUser = !filters.user || log.user === filters.user;

            let matchesDate = true;
            if (logDate instanceof Date) {
                if (filters.dateFrom && logDate < new Date(filters.dateFrom)) {
                    matchesDate = false;
                }
                if (filters.dateTo) {
                    const endDate = new Date(filters.dateTo);
                    endDate.setHours(23, 59, 59, 999);
                    if (logDate > endDate) {
                        matchesDate = false;
                    }
                }
            }
            
            return matchesSearch && matchesUser && matchesDate;
        });
    }, [logs, searchTerm, filters]);

    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    if (dataLoading && !logs) {
        return <Loader message="Завантаження журналу..." />;
    }

    return (
        <div className="animate-fade-in flex flex-col h-full">
            <div className="pane p-4 mb-4 flex flex-col md:flex-row gap-4 items-center shrink-0">
                <StyledInput
                    placeholder="Пошук в журналі..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onClear={() => setSearchTerm('')}
                    className="w-full md:w-1/3"
                />
                <select
                    value={filters.user}
                    onChange={(e) => handleFilterChange('user', e.target.value)}
                    className="input-base text-sm w-full md:w-auto"
                >
                    <option value="">Всі користувачі</option>
                    {uniqueUsers.map(user => <option key={user} value={user}>{user}</option>)}
                </select>
                <div className="flex items-end gap-4 w-full md:w-auto">
                  <StyledInput label="Від:" type="date" value={filters.dateFrom} onChange={(e) => handleFilterChange('dateFrom', e.target.value)} />
                  <StyledInput label="До:" type="date" value={filters.dateTo} onChange={(e) => handleFilterChange('dateTo', e.target.value)} />
                </div>
            </div>
            <div className="flex-grow overflow-y-auto pane">
                {filteredLogs.length > 0 ? (
                    <table className="min-w-full text-sm">
                        <thead className="sticky top-0 bg-surface/80 backdrop-blur-sm z-10">
                            <tr>
                                <th className="py-2 px-4 text-left font-semibold text-text-secondary">Час</th>
                                <th className="py-2 px-4 text-left font-semibold text-text-secondary">Користувач</th>
                                <th className="py-2 px-4 text-left font-semibold text-text-secondary">Дія</th>
                                <th className="py-2 px-4 text-left font-semibold text-text-secondary">Деталі</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-outline-variant">
                            {filteredLogs.map(log => (
                                <tr key={log.id} className="hover:bg-surface-200">
                                    <td className="py-2 px-4 whitespace-nowrap text-text-secondary">{log.timestamp instanceof Date ? log.timestamp.toLocaleString('uk-UA') : ''}</td>
                                    <td className="py-2 px-4 whitespace-nowrap text-text-primary font-medium">{log.user}</td>
                                    <td className="py-2 px-4 whitespace-nowrap text-text-primary">{log.action}</td>
                                    <td className="py-2 px-4 text-text-secondary">{log.details}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : (
                    <div className="flex flex-col items-center justify-center h-full text-text-secondary">
                        <History size={48} className="mb-4" />
                        <p>Записи в журналі відсутні або не відповідають фільтрам.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default LogScreen;
