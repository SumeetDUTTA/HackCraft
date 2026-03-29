'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminGuard({ children }: { children: React.ReactNode }) {
    const [authorized, setAuthorized] = useState(false);
    const router = useRouter();

    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => {
        const role = sessionStorage.getItem('userRole');
        if (role !== 'admin') {
            router.push('/home');
        } else {
            setAuthorized(true);
        }
    }, [router]);

    if (!authorized) return null;

    return <>{children}</>;
}
