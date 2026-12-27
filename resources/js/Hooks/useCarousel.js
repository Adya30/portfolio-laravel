import { useCallback, useEffect, useRef, useState } from 'react';

export default function useCarousel(itemCount) {
    const trackRef = useRef(null);
    const [pages, setPages] = useState(1);
    const [current, setCurrent] = useState(1);

    const getMetrics = useCallback(() => {
        const track = trackRef.current;
        if (!track) return null;
        const first = track.firstElementChild;
        if (!first) return null;
        const gap = parseFloat(getComputedStyle(track).columnGap) || 24;
        const colWidth = first.getBoundingClientRect().width;
        const container = track.getBoundingClientRect().width;
        const step = colWidth + gap;
        const perPage = Math.max(1, Math.floor((container + gap) / step));
        return { gap, step, perPage };
    }, []);

    const calc = useCallback(() => {
        const track = trackRef.current;
        if (!track) return;
        const m = getMetrics();
        if (!m) {
            setPages(1);
            setCurrent(1);
            return;
        }
        const count = track.children.length || itemCount;
        const rows = 2;
        const totalCols = Math.ceil(count / rows);
        const nextPages = Math.max(1, Math.ceil(totalCols / m.perPage));
        setPages(nextPages);
        setCurrent((prev) => Math.min(prev, nextPages));
    }, [getMetrics, itemCount]);

    useEffect(() => {
        calc();
        const track = trackRef.current;
        if (!track) return;

        let ro;
        if (typeof ResizeObserver !== 'undefined') {
            ro = new ResizeObserver(() => calc());
            ro.observe(track);
        }

        const onResize = () => calc();
        window.addEventListener('resize', onResize);

        const onScroll = () => {
            const m = getMetrics();
            if (!m) return;
            const maxScroll = track.scrollWidth - track.clientWidth;
            const pos = Math.min(track.scrollLeft, maxScroll);
            const count = track.children.length || itemCount;
            const totalCols = Math.ceil(count / 2);
            const totalPages = Math.max(1, Math.ceil(totalCols / m.perPage));

            if (maxScroll > 0 && pos >= maxScroll - 1) {
                setCurrent(totalPages);
                return;
            }
            const pageWidth = m.perPage * m.step;
            const page = Math.floor(pos / pageWidth) + 1;
            setCurrent(Math.max(1, Math.min(page, totalPages)));
        };

        track.addEventListener('scroll', onScroll, { passive: true });
        return () => {
            ro?.disconnect();
            window.removeEventListener('resize', onResize);
            track.removeEventListener('scroll', onScroll);
        };
    }, [calc, getMetrics, itemCount]);

    const go = useCallback(
        (page) => {
            const m = getMetrics();
            const track = trackRef.current;
            if (!m || !track) return;
            track.scrollTo({ left: (page - 1) * m.perPage * m.step, behavior: 'smooth' });
            setCurrent(page);
        },
        [getMetrics]
    );

    const reset = useCallback(() => {
        setCurrent(1);
        if (trackRef.current) {
            trackRef.current.scrollLeft = 0;
        }
        requestAnimationFrame(() => calc());
    }, [calc]);

    return { trackRef, pages, current, go, reset };
}
