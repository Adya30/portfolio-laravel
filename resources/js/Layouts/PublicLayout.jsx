import React, { useEffect } from 'react';
import { Head } from '@inertiajs/react';
import Navbar from '../Components/Navbar';
import Footer from '../Components/Footer';

export default function PublicLayout({ children, activeNav = 'beranda', title }) {
    useEffect(() => {
        document.documentElement.classList.remove('admin-page');
    }, []);

    return (
        <div className="min-h-screen bg-canvas dark:bg-canvas-dark text-slate-800 dark:text-white transition-colors duration-300">
            {title && <Head title={title} />}
            <Navbar activeNav={activeNav} />
            <main>{children}</main>
            <Footer />
        </div>
    );
}
