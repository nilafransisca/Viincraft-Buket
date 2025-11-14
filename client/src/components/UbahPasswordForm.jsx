import { Form, Formik, Field, ErrorMessage } from 'formik'
import React from 'react'

function UbahPasswordForm({
    initialValues,
    validationSchema,
    onSubmit,
    setShowForm // methods to close the form
}) {
  return (
      <Formik
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={onSubmit}
      >
          <Form>
              <div className='animate-fadeIn'>
                  <div className='space-y-5'>
                      <h3 className="text-lg font-semibold text-gray-700 mb-3 border-b border-gray-200 pb-2">Ubah Kata Sandi</h3>
                      {/* Current Password */}
                      <div className="transform transition-all hover:scale-[1.01]">
                          <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                              Kata Sandi Saat Ini <span className="text-pink-800">*</span>
                          </label>
                          <div className='relative'>
                              <Field
                                  type="password"
                                  id="password"
                                  name="password"
                                  className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-800 text-sm transition-all duration-200 pr-10"
                              />
                          </div>
                          <ErrorMessage className="mt-1 text-xs text-red-700" name='password' component="div" />
                      </div>
                      {/* New Password */}
                      <div className="transform transition-all hover:scale-[1.01]">
                          <label htmlFor="new_password" className="block text-sm font-medium text-gray-700 mb-1">
                              Kata Sandi Baru <span className="text-pink-800">*</span>
                          </label>
                          <div className='relative'>
                              <Field
                                  type="password"
                                  id="new_password"
                                  name="new_password"
                                  className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-800 text-sm transition-all duration-200 pr-10"
                              />
                          </div>
                          <ErrorMessage className="mt-1 text-xs text-red-700" name='new_password' component="div" />
                      </div>
                      {/* Confirm Password */}
                      <div className="transform transition-all hover:scale-[1.01]">
                          <label htmlFor="confirm_password" className="block text-sm font-medium text-gray-700 mb-1">
                              Konfirmasi Kata Sandi Baru <span className="text-pink-800">*</span>
                          </label>
                          <div className='relative'>
                              <Field
                                  type="password"
                                  id="confirm_password"
                                  name="confirm_password"
                                  className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-800 text-sm transition-all duration-200 pr-10"
                              />
                          </div>
                          <ErrorMessage className="mt-1 text-xs text-red-700" name='confirm_password' component="div" />
                      </div>

                      {/* Button */}
                      <div className="flex justify-end space-x-3 pt-5">
                          <button className="px-4 py-2 text-gray-700 rounded-lg text-sm border border-pink-800 cursor-pointer"
                              onClick={() => setShowForm(false)}>
                              Batal
                          </button>
                          <button type="submit" className="px-4 py-2 bg-pink-800 text-white rounded-lg text-sm cursor-pointer">
                              Simpan Kata Sandi
                          </button>
                      </div>
                  </div>
              </div>
          </Form>
      </Formik>
  )
}

export default UbahPasswordForm
