// src/screens/DashboardScreen.js
import React, { useMemo } from 'react';
import { ClipboardList, CheckCircle, Clock, Users, PlusCircle, AlertTriangle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { formatCurrency, getStatusStyles } from '../helpers';
import ActionButton from '../components/ActionButton';
import { useAppContext } from '../context/AppContext';

const DashboardStat = ({ title, value, icon: Icon, variant }) => {
    const variantClasses = {
        primary: { bg: 'bg-primaryContainer', text: 'text-onPrimaryContainer' },
        success: { bg: 'bg-green-500/20', text: 'text-green-400' },
        neutral: { bg: 'bg-surfaceContainerHigh', text: 'text-onSurfaceVariant' },
        tertiary: { bg: 'bg-tertiaryContainer', text: 'text-onTertiaryContainer' }
    };
    const classes = variantClasses[variant] || variantClasses.primary;

    return (
        <div className="pane p-4 flex items-center gap-4">
            <div className={`p-3 rounded-full ${classes.bg}`}>
                <Icon className={`w-6 h-6 ${classes.text}`} />
            </div>
            <div className="flex flex-col">
                <p className="text-sm text-onSurfaceVariant leading-tight">{title}</p>
                <p className="text-2xl font-bold text-onSurface leading-tight">{value}</p>
            </div>
        </div>
    );
};


const DashboardScreen = () => {
    const { user, orders, viewOrder, statusColors, theme } = useAppContext();

    const dashboardData = useMemo(() => {
        if (!Array.isArray(orders)) return { stats: {}, attentionOrders: [], statusChart: [] };
        const stats = {
            active: orders.filter(o => ['Прийнято', 'В ремонті', 'Очікує запчастини'].includes(o.status)).length,
            ready: orders.filter(o => o.status === 'Готово до видачі').length,
            finishedThisMonth: orders.filter(o => {
                const date = o.created_at;
                const now = new Date();
                return o.status === 'Видано' && date instanceof Date && date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
            }).length,
            revenueThisMonth: orders.reduce((sum, o) => {
                const date = o.created_at;
                const now = new Date();
                if (o.status === 'Видано' && date instanceof Date && date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()) {
                    return sum + (o.cost || 0);
                }
                return sum;
            }, 0),
        };
        
        const attentionOrders = orders
            .filter(o => o.priority === 'high' || o.priority === 'medium')
            .slice(0, 5);
            
        const statusCounts = orders.reduce((acc, order) => {
            if (!['Видано', 'Відмова', 'Не підлягає ремонту'].includes(order.status)) {
                acc[order.status] = (acc[order.status] || 0) + 1;
            }
            return acc;
        }, {});
        const statusChart = Object.entries(statusCounts).map(([name, count]) => ({ name, count }));
        return { stats, attentionOrders, statusChart };
    }, [orders]);

    return (
        <div className="animate-fade-in h-full flex flex-col gap-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-onSurface">Доброго дня, {user?.email?.split('@')[0]}!</h1>
                    <p className="text-onSurfaceVariant">Ось огляд вашої роботи на сьогодні.</p>
                </div>
                <ActionButton 
                    text="Створити замовлення" 
                    onClick={() => viewOrder('new')}
                    variant="filled" 
                    icon={PlusCircle} 
                />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <DashboardStat title="В роботі" value={dashboardData.stats.active} icon={Clock} variant="primary" />
                <DashboardStat title="Готові до видачі" value={dashboardData.stats.ready} icon={CheckCircle} variant="success" />
                <DashboardStat title="Завершено цього місяця" value={dashboardData.stats.finishedThisMonth} icon={ClipboardList} variant="neutral" />
                <DashboardStat title="Дохід цього місяця" value={formatCurrency(dashboardData.stats.revenueThisMonth)} icon={Users} variant="tertiary" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-grow">
                <div className="lg:col-span-1 pane p-4 flex flex-col">
                    <h3 className="text-lg font-semibold text-onSurface mb-4 flex items-center"><AlertTriangle className="text-tertiary mr-2" />Потребують уваги</h3>
                    <div className="space-y-3 overflow-y-auto">
                        {dashboardData.attentionOrders.length > 0 ? dashboardData.attentionOrders.map(order => (
                            <div key={order.id} className="p-3 rounded-lg bg-surfaceContainerHigh cursor-pointer hover:bg-onSurface/10" onClick={() => viewOrder(order.id)}>
                                <div className="flex justify-between text-sm">
                                    <span className="font-bold">№{order.order_num}</span>
                                    <span className="text-onSurfaceVariant">{order.client}</span>
                                </div>
                                <p className="text-xs text-onSurfaceVariant/70 truncate">{order.manufacturer} {order.model}</p>
                            </div>
                        )) : <p className="text-sm text-onSurfaceVariant text-center py-8">Все під контролем!</p>}
                    </div>
                </div>
                <div className="lg:col-span-2 pane p-6 flex flex-col">
                    <h3 className="text-lg font-semibold text-onSurface mb-4">Активні замовлення за статусом</h3>
                    <div className="flex-grow">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={dashboardData.statusChart} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                                <XAxis type="number" hide />
                                <YAxis type="category" dataKey="name" width={120} tick={{ fill: 'hsl(var(--color-onSurfaceVariant))', fontSize: 12 }} stroke="hsl(var(--color-outlineVariant))" axisLine={false} tickLine={false} />
                                <Tooltip
                                    cursor={{ fill: 'hsl(var(--color-surfaceContainerHighest))' }}
                                    contentStyle={{ 
                                        backgroundColor: 'hsl(var(--color-surface))',
                                        borderColor: 'hsl(var(--color-outline))',
                                        borderRadius: '1rem'
                                    }}
                                />
                                <Bar dataKey="count" name="Кількість" barSize={20}>
                                    {dashboardData.statusChart.map((entry, index) => {
                                        const { textColor } = getStatusStyles(entry.name, statusColors, theme.mode);
                                        return <Cell key={`cell-${index}`} fill={textColor} />
                                    })}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DashboardScreen;
