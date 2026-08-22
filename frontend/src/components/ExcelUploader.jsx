import React, { useState } from 'react';
import { Upload, FileSpreadsheet, CheckCircle, AlertCircle, ArrowRight, Table, Layers, FileText } from 'lucide-react';
import * as XLSX from 'xlsx';

export default function ExcelUploader({ onDataParsed, parsedData, selectedSheet, setSelectedSheet, columnMapping, setColumnMapping }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  const processFile = async (file) => {
    if (!file) return;
    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      // Try backend API first
      const res = await fetch('/api/parse-excel', {
        method: 'POST',
        body: formData,
      });

      if (res.ok) {
        const result = await res.json();
        if (result.success) {
          handleParsedResult(result);
          setLoading(false);
          return;
        }
      }
    } catch (e) {
      console.log('Backend API parse failed, falling back to client-side SheetJS parser', e);
    }

    // Client-side fallback using SheetJS (XLSX)
    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data, { type: 'array' });

      const sheetNames = workbook.SheetNames;
      const sheetHeaders = {};
      const sheetsData = {};

      sheetNames.forEach((sName) => {
        const worksheet = workbook.Sheets[sName];
        const rawJson = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

        if (rawJson.length > 0) {
          // Find first non-empty row as header
          let headerIdx = rawJson.findIndex(r => r && r.length > 0 && r.some(cell => cell !== null && cell !== ''));
          if (headerIdx === -1) headerIdx = 0;

          const rawHeader = rawJson[headerIdx] || [];
          const headers = rawHeader.map((h, i) => h ? String(h).trim() : `Column_${i+1}`);

          const rows = [];
          for (let r = headerIdx + 1; r < rawJson.length; r++) {
            const rowArr = rawJson[r];
            if (!rowArr || rowArr.length === 0) continue;

            const rowObj = {};
            let hasValue = false;
            headers.forEach((h, i) => {
              const val = rowArr[i] !== undefined && rowArr[i] !== null ? String(rowArr[i]).trim() : '';
              if (val) hasValue = true;
              rowObj[h] = val;
            });
            if (hasValue) {
              rows.push(rowObj);
            }
          }

          sheetHeaders[sName] = headers;
          sheetsData[sName] = rows;
        } else {
          sheetHeaders[sName] = [];
          sheetsData[sName] = [];
        }
      });

      handleParsedResult({
        filename: file.name,
        sheet_names: sheetNames,
        sheet_headers: sheetHeaders,
        sheets_data: sheetsData
      });
    } catch (err) {
      setError('خطا در خواندن فایل اکسل. لطفاً از سالم بودن فایل مطمئن شوید.');
    } finally {
      setLoading(false);
    }
  };

  const handleParsedResult = (result) => {
    const firstSheet = result.sheet_names[0] || 'Sheet1';
    setSelectedSheet(firstSheet);

    // Auto-detect columns
    const headers = result.sheet_headers[firstSheet] || [];
    const autoMapping = autoDetectColumns(headers);
    setColumnMapping(autoMapping);

    onDataParsed(result);
  };

  const autoDetectColumns = (headers) => {
    const mapping = {
      barcode: '',
      title: '',
      price: '',
      subtitle: '',
      quantity: ''
    };

    headers.forEach(h => {
      const lower = h.toLowerCase();
      if (!mapping.barcode && (lower.includes('بارکد') || lower.includes('کد') || lower.includes('barcode') || lower.includes('code') || lower.includes('sku') || lower.includes('id'))) {
        mapping.barcode = h;
      } else if (!mapping.title && (lower.includes('نام') || lower.includes('عنوان') || lower.includes('محصول') || lower.includes('کالا') || lower.includes('title') || lower.includes('name') || lower.includes('item'))) {
        mapping.title = h;
      } else if (!mapping.price && (lower.includes('قیمت') || lower.includes('مبلغ') || lower.includes('price') || lower.includes('cost') || lower.includes('fee'))) {
        mapping.price = h;
      } else if (!mapping.quantity && (lower.includes('تعداد') || lower.includes('موجودی') || lower.includes('qty') || lower.includes('quantity') || lower.includes('count'))) {
        mapping.quantity = h;
      } else if (!mapping.subtitle && (lower.includes('دسته') || lower.includes('برند') || lower.includes('سایز') || lower.includes('رنگ') || lower.includes('توضیح') || lower.includes('brand') || lower.includes('category'))) {
        mapping.subtitle = h;
      }
    });

    // Fallbacks if not detected
    if (!mapping.barcode && headers.length > 0) mapping.barcode = headers[0];
    if (!mapping.title && headers.length > 1) mapping.title = headers[1];
    if (!mapping.subtitle && headers.length > 2) mapping.subtitle = headers[2];

    return mapping;
  };

  const handleSheetChange = (sName) => {
    setSelectedSheet(sName);
    if (parsedData && parsedData.sheet_headers[sName]) {
      const headers = parsedData.sheet_headers[sName];
      setColumnMapping(autoDetectColumns(headers));
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const activeHeaders = parsedData && selectedSheet ? (parsedData.sheet_headers[selectedSheet] || []) : [];
  const activeRows = parsedData && selectedSheet ? (parsedData.sheets_data[selectedSheet] || []) : [];

  return (
    <div className="bg-white rounded-xl shadow-md p-6 border border-slate-200">
      <div className="flex items-center justify-between mb-4 border-b pb-3">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <FileSpreadsheet className="w-6 h-6 text-emerald-600" />
          ۱. بارگذاری فایل اکسل / جدول محصولات
        </h2>
        {parsedData && (
          <span className="bg-emerald-100 text-emerald-800 text-xs px-3 py-1 rounded-full font-medium flex items-center gap-1">
            <CheckCircle className="w-4 h-4" />
            {parsedData.filename} ({activeRows.length} ردیف)
          </span>
        )}
      </div>

      {/* Upload Dropzone */}
      <div
        className={`border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer relative ${
          dragActive ? 'border-emerald-500 bg-emerald-50' : 'border-slate-300 hover:border-emerald-400 bg-slate-50 hover:bg-emerald-50/30'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => document.getElementById('excel-file-input').click()}
      >
        <input
          id="excel-file-input"
          type="file"
          accept=".xlsx, .xls, .xlsb, .csv, .ods"
          className="hidden"
          onChange={handleFileInput}
        />

        {loading ? (
          <div className="flex flex-col items-center justify-center py-4">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-600 mb-3"></div>
            <p className="text-slate-600 font-medium">در حال خواندن و آنالیز دقیق فایل اکسل...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center">
            <Upload className="w-12 h-12 text-emerald-600 mb-3 animate-bounce" />
            <p className="text-slate-800 font-semibold text-lg mb-1">
              فایل اکسل یا CSV خود را اینجا رها کنید یا کلیک کنید
            </p>
            <p className="text-slate-500 text-sm">
              پشتیبانی از تمامی فرمت‌های استاندارد: <span className="font-semibold text-slate-700 dir-ltr inline-block">.xlsx, .xls, .xlsb, .csv, .ods</span>
            </p>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-center gap-2 text-sm">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          {error}
        </div>
      )}

      {/* Sheet selection and Column Mapping */}
      {parsedData && (
        <div className="mt-6 space-y-6 animate-fadeIn">
          {/* Sheet Selector */}
          {parsedData.sheet_names.length > 1 && (
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
              <label className="block text-slate-700 text-sm font-bold mb-2 flex items-center gap-2">
                <Layers className="w-4 h-4 text-emerald-600" />
                انتخاب شیت اکسل:
              </label>
              <div className="flex flex-wrap gap-2">
                {parsedData.sheet_names.map((sheet) => (
                  <button
                    key={sheet}
                    type="button"
                    onClick={() => handleSheetChange(sheet)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      selectedSheet === sheet
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {sheet} ({parsedData.sheets_data[sheet]?.length || 0} ردیف)
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Column Mapping Section */}
          <div className="bg-slate-50 p-5 rounded-lg border border-slate-200">
            <h3 className="text-md font-bold text-slate-800 mb-3 flex items-center gap-2">
              <Table className="w-5 h-5 text-emerald-600" />
              تطبیق ستون‌های اکسل با مشخصات لیبل (تطبیق هوشمند)
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              مشخص کنید هر کدام از بخش‌های لیبل بارکد از کدام ستون جدول اکسل شما خوانده شوند:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Barcode Field */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  ستون بارکد / کد کالا <span className="text-red-500">*</span>
                </label>
                <select
                  value={columnMapping.barcode || ''}
                  onChange={(e) => setColumnMapping({ ...columnMapping, barcode: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                >
                  <option value="">-- انتخاب کنید --</option>
                  {activeHeaders.map((h) => (
                    <option key={h} value={h}>{h}</option>
                  ))}
                </select>
              </div>

              {/* Title Field */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  ستون نام / عنوان محصول <span className="text-red-500">*</span>
                </label>
                <select
                  value={columnMapping.title || ''}
                  onChange={(e) => setColumnMapping({ ...columnMapping, title: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                >
                  <option value="">-- انتخاب کنید --</option>
                  {activeHeaders.map((h) => (
                    <option key={h} value={h}>{h}</option>
                  ))}
                </select>
              </div>

              {/* Price Field */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  ستون قیمت محصول (اختیاری)
                </label>
                <select
                  value={columnMapping.price || ''}
                  onChange={(e) => setColumnMapping({ ...columnMapping, price: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                >
                  <option value="">-- عدم نمایش قیمت --</option>
                  {activeHeaders.map((h) => (
                    <option key={h} value={h}>{h}</option>
                  ))}
                </select>
              </div>

              {/* Subtitle / SKU Field */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  ستون سایز / مشخصات / توضیحات فرعی <span className="text-red-500">*</span>
                </label>
                <select
                  value={columnMapping.subtitle || ''}
                  onChange={(e) => setColumnMapping({ ...columnMapping, subtitle: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                >
                  <option value="">-- انتخاب کنید --</option>
                  {activeHeaders.map((h) => (
                    <option key={h} value={h}>{h}</option>
                  ))}
                </select>
              </div>

              {/* Quantity Field */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  ستون تعداد چاپ لیبل (اختیاری)
                </label>
                <select
                  value={columnMapping.quantity || ''}
                  onChange={(e) => setColumnMapping({ ...columnMapping, quantity: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                >
                  <option value="">-- ۱ عدد برای هر محصول --</option>
                  {activeHeaders.map((h) => (
                    <option key={h} value={h}>{h}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Table Preview */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-bold text-slate-700 flex items-center gap-1">
                <FileText className="w-4 h-4 text-emerald-600" />
                پیش‌نمایش داده‌های استخراج شده از اکسل (نمایش ۵ ردیف اول):
              </h4>
              <span className="text-xs text-slate-500">مجموع: {activeRows.length} محصول</span>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-lg max-h-48 shadow-inner">
              <table className="w-full text-xs text-right text-slate-700">
                <thead className="bg-slate-100 text-slate-800 font-bold sticky top-0 border-b">
                  <tr>
                    <th className="p-2 border-l">#</th>
                    {activeHeaders.map((h) => (
                      <th key={h} className="p-2 border-l min-w-[100px]">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {activeRows.slice(0, 5).map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 border-b">
                      <td className="p-2 border-l font-semibold text-slate-400">{idx + 1}</td>
                      {activeHeaders.map((h) => (
                        <td key={h} className="p-2 border-l whitespace-nowrap">
                          {row[h] !== undefined ? String(row[h]) : ''}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
