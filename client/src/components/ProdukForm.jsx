import { Formik, Form, Field, FieldArray, ErrorMessage } from 'formik'
import { Dialog } from 'radix-ui';
import React from 'react'
import { useRef, useState } from 'react'
import { FaLock } from 'react-icons/fa';
import Swal from 'sweetalert2';
import { FaPlus } from 'react-icons/fa';

function ProdukForm({
    initialValues,
    validationSchema,
    onSubmit,
    mode = 'create', // 'create' or 'edit'
    product = null,
    categories = [],
}) {

    const apiURL = import.meta.env.VITE_API_URL
    const fileInputRef = useRef();
    const [isDragging, setIsDragging] = useState(false);
    const acceptedImageTypes = ['image/png', 'image/jpeg', 'image/jpg'];

    const isEditMode = mode === 'edit';

    return (
        <Formik
            initialValues={initialValues}
            validationSchema={validationSchema}
            onSubmit={onSubmit}
        >
            {({ setFieldValue, values, isSubmitting }) => (
                <Form>
                    <div className='flex flex-wrap -mx-3'>
                        {/* Kolom kiri - upload foto */}
                        <div className="w-full md:w-1/2 px-3">
                            <div className='mb-4'>
                                <label className="block mb-2 font-medium">Tambah Foto</label>
                                <div
                                    className={`border-dashed border-2 rounded-lg p-4 flex flex-col items-center justify-center h-64 bg-gray-50 transition-colors duration-200 ${isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-400'
                                        }`}
                                    onDragOver={(e) => {
                                        e.preventDefault();
                                        setIsDragging(true);
                                    }}
                                    onDragLeave={() => {
                                        setIsDragging(false);
                                    }}
                                    onDrop={(e) => {
                                        e.preventDefault();
                                        setIsDragging(false);
                                        const file = e.dataTransfer.files[0];
                                        if (file && acceptedImageTypes.includes(file.type)) {
                                            setFieldValue('foto', file);
                                        } else {
                                            Swal.fire({
                                                icon: 'error',
                                                title: 'Oops...',
                                                text: 'Hanya file JPG, JPEG, dan PNG yang diizinkan',
                                                showConfirmButton: false,
                                                timer: 1500,
                                                timerProgressBar: true,
                                                toast: true,
                                                position: 'top-end',
                                            })
                                        }
                                    }}
                                >
                                    {values.foto ? (
                                        <div className="text-center">
                                            <img
                                                src={URL.createObjectURL(values.foto)}
                                                alt="Preview"
                                                className="max-h-40 mx-auto mb-2"
                                            />
                                            <p>{values.foto.name}</p>
                                        </div>
                                    ) : isEditMode && product?.image ? (
                                        <div className="text-center">
                                            <img
                                                src={`${apiURL}/assets/images/products/${product.image}`}
                                                alt="Gambar saat ini"
                                                className="max-h-40 mx-auto mb-2"
                                            />
                                            <p className="text-gray-500 italic text-sm">Gambar saat ini</p>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="w-12 h-12 rounded-full flex items-center justify-center border-2 border-gray-400 mb-2">
                                                <FaPlus className="text-gray-400" />
                                            </div>
                                            <p className="text-center text-gray-500">Drag file di sini atau klik "Choose File"</p>
                                        </>
                                    )}
                                </div>

                                <div className="mt-2 flex items-center">
                                    <button
                                        type='button'
                                        onClick={() => fileInputRef.current.click()}
                                        className="bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400 cursor-pointer"
                                    >
                                        Choose File
                                    </button>
                                    <input
                                        ref={fileInputRef}
                                        type='file'
                                        accept='.png, .jpg, .jpeg'
                                        className='hidden'
                                        onChange={(e) => {
                                            const file = e.target.files[0];
                                            if (file && acceptedImageTypes.includes(file.type)) {
                                                setFieldValue('foto', file);
                                            } else {
                                                e.target.value = null;
                                                Swal.fire({
                                                    icon: 'error',
                                                    title: 'Oops...',
                                                    text: 'Hanya file JPG, JPEG, dan PNG yang diizinkan',
                                                    showConfirmButton: false,
                                                    timer: 1500,
                                                    timerProgressBar: true,
                                                    toast: true,
                                                    position: 'top-end',
                                                })
                                            }
                                        }}
                                    />
                                    <span className="ml-3 text-sm text-gray-500 truncate max-w-[200px]">
                                        {values.foto?.name || 'Tidak ada file dipilih'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Kolom kanan - form input */}
                        <div className="w-full md:w-1/2 px-3">
                            {/* Nama Produk */}
                            <div className='mb-4'>
                                <label className="mb-2 font-medium flex items-center gap-2">
                                    Nama Produk {isEditMode && <FaLock />}
                                </label>
                                <Field
                                    name="namaProduk"
                                    className="w-full p-2 border border-gray-300 rounded"
                                    disabled={isEditMode}
                                />
                                <ErrorMessage name="namaProduk" component="div" className="text-red-500 text-sm" />
                            </div>
                            {/* Deskripsi */}
                            <div className='mb-4'>
                                <label className="block mb-2 font-medium">Deskripsi</label>
                                <Field
                                    as="textarea"
                                    name="deskripsi"
                                    rows="3"
                                    className="w-full p-2 border border-gray-300 rounded"
                                />
                            </div>
                            {/* Spesifikasi */}
                            <div className='mb-4'>
                                <label className="block mb-2 font-medium">Spesifikasi</label>
                                <FieldArray name='spesifikasi'>
                                    {({ push, remove }) => (
                                        <>
                                            {values.spesifikasi.map((item, index) => (
                                                <div key={index} className="flex items-center mb-2 space-x-2">
                                                    <Field
                                                        name={`spesifikasi.${index}`}
                                                        className="w-full p-2 border border-gray-300 rounded"
                                                        placeholder={`Spesifikasi ${index + 1}`}
                                                    />
                                                    {values.spesifikasi.length > 1 && (
                                                        <button
                                                            type="button"
                                                            onClick={() => remove(index)}
                                                            className="px-2 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200 cursor-pointer"
                                                        >
                                                            🗑
                                                        </button>
                                                    )}
                                                </div>
                                            ))}
                                            <button
                                                type='button'
                                                onClick={() => push('')}
                                                className="mt-2 px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 cursor-pointer"
                                            >
                                                + Tambah Spesifikasi
                                            </button>
                                        </>
                                    )}
                                </FieldArray>
                            </div>
                            {/* Kategori */}
                            <div className='mb-4'>
                                <label className="mb-2 font-medium flex items-center gap-2">Kategori {isEditMode && <FaLock />}</label>
                                <Field
                                    as="select"
                                    name="kategori"
                                    className="w-full p-2 border border-gray-300 rounded cursor-pointer"
                                    disabled={isEditMode}
                                >
                                    {isEditMode ? (
                                        <option value={product.category_id}>{product.category.name}</option>
                                    ) : (
                                        <>
                                            <option value="">Pilih Kategori</option>
                                            {categories.map((category) => (
                                                <option key={category.id} value={category.id}>
                                                    {category.name}
                                                </option>
                                            ))}
                                        </>
                                    )}
                                </Field>
                                <ErrorMessage name="kategori" component="div" className="text-red-500 text-sm" />
                            </div>
                            {/* Harga */}
                            <div className='mb-4'>
                                <label className="block mb-2 font-medium">Harga</label>
                                <div className='relative'>
                                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">Rp.</span>
                                    <Field name="harga" className="w-full pl-12 p-2 border border-gray-300 rounded" />
                                </div>
                                <ErrorMessage name="harga" component="div" className="text-red-500 text-sm" />
                            </div>
                            {/* Status Barang */}
                            <div className='mb-4'>
                                <label className="block mb-2 font-medium">Status Barang</label>
                                <Field as="select" name="statusBarang" className="w-full p-2 border border-gray-300 rounded cursor-pointer">
                                    <option value="">Pilih Status</option>
                                    <option value="Aktif">Aktif</option>
                                    <option value="Tidak Aktif">Tidak Aktif</option>
                                </Field>
                                <ErrorMessage name="statusBarang" component="div" className="text-red-500 text-sm" />
                            </div>

                            <div className="flex justify-end mt-6 space-x-2">
                                <Dialog.Close asChild>
                                    <button type="button" className="px-6 py-2 border border-[#6D253C] text-[#6D253C] rounded hover:bg-gray-100 cursor-pointer">
                                        Batal
                                    </button>
                                </Dialog.Close>
                                <button type="submit" disabled={isSubmitting} className="px-6 py-2 bg-[#6D253C] text-white rounded hover:bg-[#8e3350] cursor-pointer">
                                    Simpan
                                </button>
                            </div>
                        </div>
                    </div>
                </Form>
            )}
        </Formik>
    )
}

export default ProdukForm
