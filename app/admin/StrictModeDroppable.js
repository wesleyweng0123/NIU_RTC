'use client';

import { useEffect, useState } from 'react';
import { Droppable } from 'react-beautiful-dnd';

export const StrictModeDroppable = ({ children, ...props }) => {
    const [enabled, setEnabled] = useState(false);

    useEffect(() => {
        const animation = requestAnimationFrame(() => setEnabled(true));
        return () => {
            cancelAnimationFrame(animation);
            setEnabled(false);
        };
    }, []);

    if (!enabled) {
        return null;
    }

    return (
        <Droppable
            {...props}
            isDropDisabled={props.isDropDisabled || false}
            isCombineEnabled={props.isCombineEnabled || false}
            ignoreContainerClipping={props.ignoreContainerClipping || false}
        >
            {children}
        </Droppable>
    );
}; 