// src/screens/OrdersScreen.js
import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import OrderList from '../components/OrderList';
import OrderDetailsPanel from '../components/OrderDetailsPanel';
import Loader from '../components/Loader';

const OrdersScreen = () => {
    const { orders, dataLoading, focusedOrderId, setFocusedOrderId } = useAppContext();
    const [selectedOrderId, setSelectedOrderId] = useState(null);

    useEffect(() => {
        if (focusedOrderId) {
            setSelectedOrderId(focusedOrderId);
            setFocusedOrderId(null);
        }
    }, [focusedOrderId, setFocusedOrderId]);

    useEffect(() => {
        if (!selectedOrderId && !dataLoading && orders && orders.length > 0) {
            if (selectedOrderId !== 'new') {
                setSelectedOrderId(orders[0].id);
            }
        }
    }, [orders, dataLoading, selectedOrderId]);

    if (dataLoading && !orders) {
        return <Loader message="Завантаження замовлень..." />;
    }

    return (
        <div className="flex h-full gap-6 animate-fade-in">
            <div className="w-1/3 xl:w-1/4 shrink-0">
                <OrderList 
                    orders={orders || []} 
                    selectedOrderId={selectedOrderId}
                    onSelectOrder={setSelectedOrderId}
                />
            </div>
            <div className="flex-grow">
                <OrderDetailsPanel 
                    orderId={selectedOrderId} 
                    onSelectOrder={setSelectedOrderId} 
                />
            </div>
        </div>
    );
};

export default OrdersScreen;