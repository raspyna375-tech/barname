import React, { useState } from 'react';
import { Barcode, FileSpreadsheet, Settings, Printer, Sparkles, HelpCircle } from 'lucide-react';
import ExcelUploader from './components/ExcelUploader';
import LabelConfigurator from './components/LabelConfigurator';
import PrintPreview from './components/PrintPreview';

export default function App() {
  const [activeTab, setActiveTab] = useState('upload'); // 'upload' | 'config' | 'preview'
  const [parsedData, setParsedData] = useState(null);
  const [selectedSheet, setSelectedSheet] = useState('');
  const [columnMapping, setColumnMapping] = useState({
    barcode: '',
    title: '',
    price: '',
    subtitle: '',
    quantity: ''
  });

  const [config, setConfig] = useState({
    width: 51.5, // mm (for total 107mm width across 2 columns + 2mm gap)
    height: 27, // mm
    cols: 2,
    gapX: 2, // mm
    gapY: 2, // mm
    marginTop: 2,
    marginLeft: 2,
    barcodeType: 'CODE128',
    barcodeHeight: 28,
    fontSizeBarcodeText: 11,
    fontSizeTitle: 9,
    fontSizeSubtitle: 9,
    fontSizePrice: 9,
    gapBarcodeToDigits: 1, // mm or px spacing between barcode graphic and digits
    gapDigitsToTitle: 2,   // mm or px spacing between barcode digits and product title
    gapTitleToSubtitle: 2, // mm or px spacing between product title and size/subtitle
    showTitle: true,
    showPrice: false,
    showSubtitle: true,
    showBorder: false,
  });

  const sampleProduct = React.useMemo(() => {
    if (!parsedData || !selectedSheet || !parsedData.sheets_data[selectedSheet]?.length) {
      return {
        barcode: '15700140',
        title: 'سویشرت بائنس گتر راه راه طوسی سفید',
        price: '250000',
        subtitle: 'سایز: 40',
      };
    }
    const firstRow = parsedData.sheets_data[selectedSheet][0];
    return {
      barcode: columnMapping.barcode ? firstRow[columnMapping.barcode] : '15700140',
      title: columnMapping.title ? firstRow[columnMapping.title] : 'سویشرت بائنس گتر راه راه طوسی سفید',
      price: columnMapping.price ? firstRow[columnMapping.price] : '250000',
      subtitle: columnMapping.subtitle ? firstRow[columnMapping.subtitle] : 'سایز: 40',
    };
  }, [parsedData, selectedSheet, columnMapping]);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 font-sans dir-rtl" dir="rtl">
      {/* Top Navbar */}
      <header className="bg-slate-900 text-white shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="bg-slate-800 p-1.5 rounded-xl shadow-md border border-slate-700 flex items-center justify-center">
              <img src="/logo.png" alt="Artexatech Logo" className="h-10 w-auto object-contain" />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight text-white flex items-center gap-2">
                نرم‌افزار جامع تولید بارکد و چاپ لیبل از اکسل
                <span className="bg-emerald-500/20 text-emerald-400 text-xs px-2 py-0.5 rounded border border-emerald-500/30">نسخه حرفه‌ای</span>
              </h1>
              <p className="text-xs text-slate-400">
                پشتیبانی کامل از تمامی فرمت‌های اکسل (XLSX, XLS, XLSB, CSV, ODS) با تنظیم دقیق ابعاد چاپ
              </p>
            </div>
          </div>

          {/* Navigation Steps Header */}
          <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-xl border border-slate-700">
            <button
              onClick={() => setActiveTab('upload')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'upload' ? 'bg-emerald-600 text-white shadow' : 'text-slate-300 hover:text-white'
              }`}
            >
              <FileSpreadsheet className="w-4 h-4" />
              ۱. اکسل
            </button>

            <button
              onClick={() => setActiveTab('config')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'config' ? 'bg-emerald-600 text-white shadow' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Settings className="w-4 h-4" />
              ۲. تنظیم ابعاد
            </button>

            <button
              onClick={() => setActiveTab('preview')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'preview' ? 'bg-emerald-600 text-white shadow' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Printer className="w-4 h-4" />
              ۳. پیش‌نمایش و چاپ
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {activeTab === 'upload' && (
          <div className="space-y-6">
            <ExcelUploader
              onDataParsed={(data) => setParsedData(data)}
              parsedData={parsedData}
              selectedSheet={selectedSheet}
              setSelectedSheet={setSelectedSheet}
              columnMapping={columnMapping}
              setColumnMapping={setColumnMapping}
            />

            {parsedData && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setActiveTab('config')}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-6 rounded-xl shadow-md transition-all flex items-center gap-2"
                >
                  تأیید و ادامه به تنظیم ابعاد لیبل
                  <Sparkles className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'config' && (
          <div className="space-y-6">
            <LabelConfigurator
              config={config}
              setConfig={setConfig}
              sampleProduct={sampleProduct}
            />

            <div className="flex justify-between items-center">
              <button
                type="button"
                onClick={() => setActiveTab('upload')}
                className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold py-3 px-6 rounded-xl transition-all"
              >
                بازگشت به بارگذاری فایل
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('preview')}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-6 rounded-xl shadow-md transition-all flex items-center gap-2"
              >
                مشاهده چیدمان و آماده‌سازی برای چاپ
                <Printer className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {activeTab === 'preview' && (
          <div className="space-y-6">
            <PrintPreview
              parsedData={parsedData}
              selectedSheet={selectedSheet}
              columnMapping={columnMapping}
              config={config}
            />

            <div className="flex justify-start">
              <button
                type="button"
                onClick={() => setActiveTab('config')}
                className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold py-3 px-6 rounded-xl transition-all"
              >
                تغییر ابعاد و تنظیمات
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-6 border-t border-slate-800 mt-12 text-center text-xs">
        <p className="max-w-4xl mx-auto px-4 space-y-1">
          <div>
            برنامه نویسی شده توسط {' '}
            <a
              href="https://artextech.ir/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-400 font-bold hover:underline"
            >
              آرتکساتک
            </a>
          </div>
          <div>
            سیستم هوشمند تولید بارکد و لیبل زدن متصل به اکسل — سازگار با انواع چاپگرهای حرارتی (Xprinter, Zebra, TSC, Honeywell) و پرینترهای A4
          </div>
        </p>
      </footer>
    </div>
  );
}
