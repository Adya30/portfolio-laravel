import '../css/app.css';
import 'remixicon/fonts/remixicon.css';
import 'animate.css/animate.min.css';
import 'aos/dist/aos.css';
import 'highlight.js/styles/atom-one-dark.min.css';

import React, { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import AOS from 'aos';
import { AppProvider } from './contexts/AppContext';

createInertiaApp({
    resolve: (name) =>
        resolvePageComponent(`./Pages/${name}.jsx`, import.meta.glob('./Pages/**/*.jsx')),
    setup({ el, App, props }) {
        const Root = () => {
            useEffect(() => {
                AOS.init({
                    once: true,
                    duration: 600,
                    easing: 'ease-out-cubic',
                });
            }, []);

            return (
                <AppProvider initialActiveNav={props.initialPage?.props?.activeNav || 'beranda'}>
                    <App {...props} />
                </AppProvider>
            );
        };

        createRoot(el).render(<Root />);
    },
    progress: {
        color: '#f97316',
        showSpinner: false,
    },
});
