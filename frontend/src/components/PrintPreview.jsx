import React, { useMemo } from 'react';
import { Printer, Copy, AlertTriangle, FileText } from 'lucide-react';
import BarcodeGenerator from './BarcodeGenerator';
import '../styles/print.css';

export default function PrintPreview({ parsedData, selectedSheet, columnMapping, config }) {
  const activeRows = useMemo(() => {
    if (!parsedData || !selectedSheet) return [];
    return parsedData.sheets_data[selectedSheet] || [];
  }, [parsedData, selectedSheet]);

  // Generate expanded label items according to quantity column
  const expandedLabels = useMemo(() => {
    if (!activeRows.length) return [];
    const labels = [];

    activeRows.forEach((row, index) => {
      const barcode = columnMapping.barcode ? String(row[columnMapping.barcode] || '').trim() : '';
      const title = columnMapping.title ? String(row[columnMapping.title] || '').trim() : '';
      const price = columnMapping.price ? String(row[columnMapping.price] || '').trim() : '';
      const subtitle = columnMapping.subtitle ? String(row[columnMapping.subtitle] || '').trim() : '';
      let qty = 1;

      if (columnMapping.quantity && row[columnMapping.quantity]) {
        const parsedQty = parseInt(row[columnMapping.quantity], 10);
        if (!isNaN(parsedQty) && parsedQty > 0) {
          qty = Math.min(parsedQty, 500); // safety cap
        }
      }

      if (barcode || title) {
        for (let i = 0; i < qty; i++) {
          labels.push({
            id: `${index}-${i}`,
            barcode: barcode || '000000',
            title: title || 'بدون عنوان',
            price: price,
            subtitle: subtitle,
            itemNum: index + 1,
            copyNum: i + 1,
            totalCopies: qty
          });
        }
      }
    });

    return labels;
  }, [activeRows, columnMapping]);

  const handlePrint = () => {
    window.print();
  };

  if (!expandedLabels.length) {
    return (
      <div className="bg-white rounded-xl shadow-md p-8 text-center border border-slate-200">
        <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-3 animate-pulse" />
        <h3 className="text-lg font-bold text-slate-800 mb-1">هنوز داده‌ای برای چاپ بارکد انتخاب نشده است</h3>
        <p className="text-slate-500 text-sm">
          لطفاً فایل اکسل خود را در مرحله ۱ بارگذاری و ستون بارکد و عنوان کالا را انتخاب کنید.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-md p-6 border border-slate-200">
      {/* Header & Print Control */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6 border-b pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Printer className="w-6 h-6 text-emerald-600" />
            ۳. پیش‌نمایش چیدمان و ارسال مستقیم به چاپگر
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            مجموع کل لیبل‌های آماده چاپ: <span className="font-bold text-emerald-700">{expandedLabels.length} عدد</span> (از {activeRows.length} عنوان محصول)
          </p>
        </div>

        <button
          type="button"
          onClick={handlePrint}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-8 rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center gap-2 transform active:scale-95"
        >
          <Printer className="w-5 h-5" />
          شروع چاپ لیبل‌ها (Print)
        </button>
      </div>

      {/* Screen Grid Preview */}
      <div className="bg-slate-100 p-6 rounded-xl border border-slate-300 overflow-x-auto">
        <p className="text-xs font-semibold text-slate-600 mb-4 flex items-center gap-1">
          <FileText className="w-4 h-4 text-emerald-600" />
          پیش‌نمایش صفحه چیدمان شده (شبکه‌ای به عرض {config.cols} ستون):
        </p>

        <div
          id="printable-labels-area"
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${config.cols}, ${config.width}mm)`,
            columnGap: `${config.gapX}mm`,
            rowGap: `${config.gapY}mm`,
            marginTop: `${config.marginTop}mm`,
            marginLeft: `${config.marginLeft}mm`,
            direction: 'rtl',
            justifyContent: 'center'
          }}
        >
          {expandedLabels.map((lbl) => (
            <div
              key={lbl.id}
              style={{
                width: `${config.width}mm`,
                height: `${config.height}mm`,
                padding: '1mm 1.5mm',
                boxSizing: 'border-box'
              }}
              className={`label-card bg-white text-slate-900 rounded-md flex flex-col justify-between items-center text-center relative overflow-hidden ${
                config.showBorder ? 'border border-slate-400' : ''
              }`}
            >
              {/* Barcode graphic on top */}
              <div
                className="w-full flex justify-center items-center"
                style={{ marginBottom: `${config.gapDigitsToTitle !== undefined ? config.gapDigitsToTitle : 2}px` }}
              >
                <BarcodeGenerator
                  value={lbl.barcode}
                  type={config.barcodeType}
                  height={config.barcodeHeight}
                  showText={true}
                  fontSize={config.fontSizeBarcodeText || 11}
                  textMargin={config.gapBarcodeToDigits !== undefined ? config.gapBarcodeToDigits : 1}
                />
              </div>

              {/* Title below barcode */}
              {config.showTitle && (
                <div
                  style={{
                    fontSize: `${config.fontSizeTitle}pt`,
                    marginBottom: `${config.gapTitleToSubtitle !== undefined ? config.gapTitleToSubtitle : 2}px`,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    wordBreak: 'break-word'
                  }}
                  className="font-bold text-slate-900 w-full px-0.5 leading-snug text-center"
                >
                  {lbl.title}
                </div>
              )}

              {/* Subtitle / Size at bottom */}
              {config.showSubtitle && lbl.subtitle && (
                <div
                  style={{ fontSize: `${config.fontSizeSubtitle || 9}pt` }}
                  className="font-bold text-slate-900 truncate w-full px-0.5 leading-tight text-center"
                >
                  {lbl.subtitle}
                </div>
              )}

              {/* Price */}
              {config.showPrice && lbl.price && (
                <div
                  style={{ fontSize: `${config.fontSizePrice}pt` }}
                  className="font-extrabold text-slate-900 w-full px-0.5 leading-tight border-t border-slate-200 pt-0.5"
                >
                  قیمت: {isNaN(Number(lbl.price)) ? lbl.price : Number(lbl.price).toLocaleString('fa-IR')} تومان
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
