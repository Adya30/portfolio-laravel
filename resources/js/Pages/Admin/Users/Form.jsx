import React from 'react';
import { Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { Field, PageTitle, btnPrimaryClass, btnSecondaryClass, inputClass } from '../../../Components/Admin/AdminUI';

export default function UsersForm({ user = null }) {
    const isEdit = Boolean(user);
    const { data, setData, post, put, processing, errors } = useForm({
        name: user?.name || '',
        email: user?.email || '',
        password: '',
        role: user?.role || 'materi',
    });

    const submit = (e) => {
        e.preventDefault();
        if (isEdit) {
            put(`/admin/users/${user.id}`);
        } else {
            post('/admin/users');
        }
    };

    return (
        <AdminLayout
            title={isEdit ? 'Edit User' : 'Tambah User'}
            pageTitle={isEdit ? 'Edit User' : 'Tambah User'}
            activeMenu="users"
        >
            <PageTitle />

            <div className="bg-white dark:bg-[#162032] rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm p-6 w-full">
                <form onSubmit={submit} className="space-y-5">
                    <Field label="Nama Lengkap" required error={errors.name}>
                        <input
                            type="text"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            className={inputClass}
                            autoFocus
                            required
                        />
                    </Field>

                    <Field label="Email" required error={errors.email}>
                        <input
                            type="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            className={inputClass}
                            required
                        />
                    </Field>

                    <Field
                        label={isEdit ? 'Password Baru (Opsional)' : 'Password'}
                        required={!isEdit}
                        error={errors.password}
                        hint={isEdit ? 'Kosongkan jika tidak ingin mengubah password.' : 'Minimal 6 karakter.'}
                    >
                        <input
                            type="password"
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            className={inputClass}
                            required={!isEdit}
                        />
                    </Field>

                    <Field label="Role" required error={errors.role}>
                        <select
                            value={data.role}
                            onChange={(e) => setData('role', e.target.value)}
                            className={inputClass}
                        >
                            <option value="admin">Admin (Akses Penuh)</option>
                            <option value="materi">Materi (Hanya Kelola Materi)</option>
                        </select>
                    </Field>

                    <div className="flex items-center gap-3 pt-2 border-t border-slate-100 dark:border-white/10">
                        <button type="submit" disabled={processing} className={btnPrimaryClass}>
                            <i className="ri-save-line" />
                            <span>{processing ? 'Menyimpan...' : 'Simpan'}</span>
                        </button>
                        <Link href="/admin/users" className={btnSecondaryClass}>
                            Batal
                        </Link>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
