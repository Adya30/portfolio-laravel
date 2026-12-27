import { useState } from 'react';
import { usePage } from '@inertiajs/react';

export default function useDragReorder(initialItems, reorderUrl) {
    const [items, setItems] = useState(initialItems);
    const [draggedId, setDraggedId] = useState(null);
    const [saving, setSaving] = useState(false);
    const { csrfToken } = usePage().props;

    // Sync when props update
    const syncItems = (nextItems) => setItems(nextItems);

    const onDragStart = (id) => {
        setDraggedId(id);
    };

    const onDragOver = (e, targetId) => {
        e.preventDefault();
        if (!draggedId || draggedId === targetId) return;

        setItems((prev) => {
            const oldIdx = prev.findIndex((item) => item.id === draggedId);
            const newIdx = prev.findIndex((item) => item.id === targetId);
            if (oldIdx === -1 || newIdx === -1) return prev;
            const copy = [...prev];
            const [moved] = copy.splice(oldIdx, 1);
            copy.splice(newIdx, 0, moved);
            return copy;
        });
    };

    const onDragEnd = async () => {
        setDraggedId(null);
        if (!reorderUrl) return;
        setSaving(true);
        try {
            await fetch(reorderUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrfToken || document.querySelector('meta[name="csrf-token"]')?.content || '',
                    Accept: 'application/json',
                },
                body: JSON.stringify({ ids: items.map((i) => i.id) }),
            });
        } catch {
            // ignore
        } finally {
            setSaving(false);
        }
    };

    return { items, setItems: syncItems, draggedId, saving, onDragStart, onDragOver, onDragEnd };
}
