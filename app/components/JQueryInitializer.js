'use client';

import { useEffect } from 'react';
import $ from 'jquery';

export default function JQueryInitializer() {
    useEffect(() => {
        try {
            // Initialize jQuery
            if (typeof window !== 'undefined') {
                window.$ = window.jQuery = $;
            }
        } catch (error) {
            console.error('Error initializing jQuery:', error);
        }

        // Cleanup function
        return () => {
            try {
                if (typeof window !== 'undefined') {
                    delete window.$;
                    delete window.jQuery;
                }
            } catch (error) {
                console.error('Error cleaning up jQuery:', error);
            }
        };
    }, []);

    return null;
} 