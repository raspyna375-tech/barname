import React from 'react';
import { Settings, Sliders, Type, Grid, Eye, Check, RefreshCw } from 'lucide-react';
import BarcodeGenerator from './BarcodeGenerator';

export default function LabelConfigurator({ config, setConfig, sampleProduct }) {
  const handleChange = (key, value) => {
    setConfig(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const presetSizes = [
    { name: '⭐ رول ۲ ردیفه (107x27 میلی‌متر)', width: 51.5, height: 27, cols: 2, gapX: 2, gapY: 2, unit: 'mm' },
    { name: 'حرارتی تک ردیفه (50x30 میلی‌متر)', width: 50, height: 30, cols: 1, gapX: 0, gapY: 2, unit: 'mm' },
    { name: 'حرارتی دو ردیفه (40x25 میلی‌متر)', width: 40, height: 25, cols: 2, gapX: 3, gapY: 2, unit: 'mm' },
    { name: 'لیبل استاندارد A4 (24 تایی - 70x37 mm)', width: 70, height: 37, cols: 3, gapX: 2, gapY: 0, marginTop: 10, marginLeft: 5, unit: 'mm' },
  ];

  const applyPreset = (preset) => {
    setConfig(prev => ({
      ...prev,
      width: preset.width,
      height: preset.height,
      cols: preset.cols,
      gapX: preset.gapX,
      gapY: preset.gapY,
      marginTop: preset.marginTop !== undefined ? preset.marginTop : prev.marginTop,
      marginLeft: preset.marginLeft !== undefined ? preset.marginLeft : prev.marginLeft,
      unit: preset.unit || 'mm',
    }));
  };

  return (
    <div className="bg-white rounded-xl shadow-md p-6 border border-slate-200">
      <div className="flex items-center justify-between mb-4 border-b pb-3">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <Settings className="w-6 h-6 text-emerald-600" />
          ۲. تنظیمات دقیق ابعاد لیبل و طراحی قالب بارکد
        </h2>
        <span className="text-xs bg-slate-100 text-slate-700 px-3 py-1 rounded-full font-medium">
          واحد اندازه: میلی‌متر (mm)
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Settings Panel */}
        <div className="lg:col-span-7 space-y-6">
          {/* Preset Buttons */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">
              قالب‌های پیش‌فرض پرکاربرد چاپگرها (پری‌ست):
            </label>
            <div className="flex flex-wrap gap-2">
              {presetSizes.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => applyPreset(p)}
                  className="px-3 py-1.5 text-xs bg-slate-100 hover:bg-emerald-100 hover:text-emerald-800 text-slate-700 rounded-lg border border-slate-200 transition-colors font-medium"
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>

          {/* Exact Dimensions Inputs */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-emerald-600" />
              ابعاد دقیق هر لیبل و فاصله بین آن‌ها:
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-slate-600 font-semibold mb-1">عرض لیبل (mm)</label>
                <input
                  type="number"
                  value={config.width}
                  onChange={(e) => handleChange('width', Number(e.target.value))}
                  className="w-full bg-white border border-slate-300 rounded-lg p-2 text-sm text-center font-bold outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-600 font-semibold mb-1">ارتفاع لیبل (mm)</label>
                <input
                  type="number"
                  value={config.height}
                  onChange={(e) => handleChange('height', Number(e.target.value))}
                  className="w-full bg-white border border-slate-300 rounded-lg p-2 text-sm text-center font-bold outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-600 font-semibold mb-1">تعداد ستون در صفحه</label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={config.cols}
                  onChange={(e) => handleChange('cols', Number(e.target.value))}
                  className="w-full bg-white border border-slate-300 rounded-lg p-2 text-sm text-center font-bold outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-600 font-semibold mb-1">فاصله افقی بین لیبل‌ها (mm)</label>
                <input
                  type="number"
                  value={config.gapX}
                  onChange={(e) => handleChange('gapX', Number(e.target.value))}
                  className="w-full bg-white border border-slate-300 rounded-lg p-2 text-sm text-center outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-600 font-semibold mb-1">فاصله عمودی بین لیبل‌ها (mm)</label>
                <input
                  type="number"
                  value={config.gapY}
                  onChange={(e) => handleChange('gapY', Number(e.target.value))}
                  className="w-full bg-white border border-slate-300 rounded-lg p-2 text-sm text-center outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-600 font-semibold mb-1">حاشیه بالا/راست صفحه (mm)</label>
                <input
                  type="number"
                  value={config.marginTop}
                  onChange={(e) => handleChange('marginTop', Number(e.target.value))}
                  className="w-full bg-white border border-slate-300 rounded-lg p-2 text-sm text-center outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            {/* Section Spacing Controls */}
            <div className="mt-4 pt-3 border-t border-slate-200">
              <h4 className="text-xs font-bold text-slate-700 mb-2">تنظیم فاصله بین بخش‌های داخل بارکد (میلی‌متر / پیکسل):</h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-600 mb-1">فاصله بارکد تا ارقام</label>
                  <input
                    type="number"
                    min="-20"
                    max="20"
                    value={config.gapBarcodeToDigits !== undefined ? config.gapBarcodeToDigits : 1}
                    onChange={(e) => handleChange('gapBarcodeToDigits', Number(e.target.value))}
                    className="w-full bg-white border border-slate-300 rounded-lg p-1.5 text-xs text-center font-bold outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-600 mb-1">فاصله ارقام تا نام کالا</label>
                  <input
                    type="number"
                    min="-20"
                    max="20"
                    value={config.gapDigitsToTitle !== undefined ? config.gapDigitsToTitle : 2}
                    onChange={(e) => handleChange('gapDigitsToTitle', Number(e.target.value))}
                    className="w-full bg-white border border-slate-300 rounded-lg p-1.5 text-xs text-center font-bold outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-600 mb-1">فاصله نام تا سایز / توضیحات</label>
                  <input
                    type="number"
                    min="-20"
                    max="20"
                    value={config.gapTitleToSubtitle !== undefined ? config.gapTitleToSubtitle : 2}
                    onChange={(e) => handleChange('gapTitleToSubtitle', Number(e.target.value))}
                    className="w-full bg-white border border-slate-300 rounded-lg p-1.5 text-xs text-center font-bold outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Barcode & Content Settings */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
              <Type className="w-4 h-4 text-emerald-600" />
              تنظیمات نوع بارکد و فونت:
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-600 font-semibold mb-1">نوع و استاندارد بارکد</label>
                <select
                  value={config.barcodeType}
                  onChange={(e) => handleChange('barcodeType', e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg p-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="CODE128">CODE128 (استاندارد عمومی کلیه کالاها)</option>
                  <option value="EAN13">EAN-13 (13 رقمی فروشگاهی)</option>
                  <option value="EAN8">EAN-8 (8 رقمی)</option>
                  <option value="UPC">UPC-A (12 رقمی)</option>
                  <option value="CODE39">CODE39</option>
                  <option value="QR">کد دو بعدی QR Code</option>
                  <option value="DATAMATRIX">DataMatrix</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-600 font-semibold mb-1">ارتفاع گرافیک بارکد (میلی‌متر)</label>
                <input
                  type="number"
                  min="10"
                  max="100"
                  value={config.barcodeHeight}
                  onChange={(e) => handleChange('barcodeHeight', Number(e.target.value))}
                  className="w-full bg-white border border-slate-300 rounded-lg p-2 text-sm text-center font-bold text-emerald-700 outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-600 font-semibold mb-1">اندازه ارقام / کد بارکد</label>
                <input
                  type="number"
                  min="6"
                  max="24"
                  value={config.fontSizeBarcodeText || 11}
                  onChange={(e) => handleChange('fontSizeBarcodeText', Number(e.target.value))}
                  className="w-full bg-white border border-slate-300 rounded-lg p-2 text-sm text-center font-bold text-emerald-700 outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-600 font-semibold mb-1">اندازه فونت نام / عنوان کالا</label>
                <input
                  type="number"
                  min="6"
                  max="24"
                  value={config.fontSizeTitle}
                  onChange={(e) => handleChange('fontSizeTitle', Number(e.target.value))}
                  className="w-full bg-white border border-slate-300 rounded-lg p-2 text-sm text-center font-bold text-emerald-700 outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-600 font-semibold mb-1">اندازه فونت سایز / توضیحات کالا</label>
                <input
                  type="number"
                  min="6"
                  max="24"
                  value={config.fontSizeSubtitle || 9}
                  onChange={(e) => handleChange('fontSizeSubtitle', Number(e.target.value))}
                  className="w-full bg-white border border-slate-300 rounded-lg p-2 text-sm text-center font-bold text-emerald-700 outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-600 font-semibold mb-1">اندازه فونت قیمت کالا</label>
                <input
                  type="number"
                  min="6"
                  max="24"
                  value={config.fontSizePrice}
                  onChange={(e) => handleChange('fontSizePrice', Number(e.target.value))}
                  className="w-full bg-white border border-slate-300 rounded-lg p-2 text-sm text-center font-bold outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            {/* Display Toggles */}
            <div className="mt-4 pt-3 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.showTitle}
                  onChange={(e) => handleChange('showTitle', e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500 h-4 w-4"
                />
                <span className="font-medium text-slate-700">نمایش نام کالا</span>
              </label>

              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.showPrice}
                  onChange={(e) => handleChange('showPrice', e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500 h-4 w-4"
                />
                <span className="font-medium text-slate-700">نمایش قیمت</span>
              </label>

              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.showSubtitle}
                  onChange={(e) => handleChange('showSubtitle', e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500 h-4 w-4"
                />
                <span className="font-medium text-slate-700">نمایش توضیحات</span>
              </label>

              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.showBorder}
                  onChange={(e) => handleChange('showBorder', e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500 h-4 w-4"
                />
                <span className="font-medium text-slate-700">کادر دور لیبل</span>
              </label>
            </div>
          </div>
        </div>

        {/* Live Single Label Preview */}
        <div className="lg:col-span-5 flex flex-col justify-between bg-slate-100 p-5 rounded-xl border border-slate-300">
          <div>
            <h3 className="text-sm font-bold text-slate-800 mb-2 flex items-center gap-2">
              <Eye className="w-4 h-4 text-emerald-600" />
              پیش‌نمایش زنده تک لیبل (مقیاس واقعی):
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              ابعاد دقیق: {config.width} × {config.height} میلی‌متر
            </p>

            {/* Label Container simulating mm dimensions */}
            <div className="flex justify-center items-center py-6 bg-slate-200 rounded-lg min-h-[220px]">
              <div
                style={{
                  width: `${config.width * 3.78}px`,
                  height: `${config.height * 3.78}px`,
                  padding: '2px 4px',
                  boxSizing: 'border-box'
                }}
                className={`bg-white text-slate-900 rounded-md flex flex-col justify-center items-center text-center shadow-md relative overflow-hidden transition-all ${
                  config.showBorder ? 'border border-slate-400' : ''
                }`}
              >
                {/* Barcode Graphic on top */}
                <div
                  className="w-full flex justify-center items-center"
                  style={{ marginBottom: `${config.gapDigitsToTitle !== undefined ? config.gapDigitsToTitle : 2}px` }}
                >
                  <BarcodeGenerator
                    value={sampleProduct?.barcode || '15700140'}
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
                      fontSize: `${config.fontSizeTitle}px`,
                      marginBottom: `${config.gapTitleToSubtitle !== undefined ? config.gapTitleToSubtitle : 2}px`,
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      wordBreak: 'break-word'
                    }}
                    className="font-bold text-slate-900 w-full px-0.5 leading-snug text-center"
                  >
                    {sampleProduct?.title || 'سویشرت بائنس گتر راه راه طوسی سفید'}
                  </div>
                )}

                {/* Subtitle / Size at bottom */}
                {config.showSubtitle && (
                  <div
                    style={{ fontSize: `${config.fontSizeSubtitle || 9}px` }}
                    className="font-bold text-slate-900 truncate w-full px-0.5 leading-tight text-center"
                  >
                    {sampleProduct?.subtitle || 'سایز: 40'}
                  </div>
                )}

                {/* Price */}
                {config.showPrice && (
                  <div
                    style={{ fontSize: `${config.fontSizePrice}px` }}
                    className="font-extrabold text-slate-900 w-full px-1 leading-tight border-t border-slate-200 pt-0.5"
                  >
                    قیمت: {sampleProduct?.price ? Number(sampleProduct.price).toLocaleString('fa-IR') : '۲۵۰,۰۰۰'} تومان
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="text-xs text-slate-500 bg-white p-3 rounded-lg border border-slate-200 mt-4">
            <p className="font-semibold text-slate-700 mb-1">نکته مهم چاپگرهای لیبل:</p>
            تغییرات ابعاد و فاصله لیبل‌ها به صورت آنی اعمال می‌شوند. در مرحله بعدی پیش‌نمایش کامل چیدمان چاپ را مشاهده خواهید کرد.
          </div>
        </div>
      </div>
    </div>
  );
}
