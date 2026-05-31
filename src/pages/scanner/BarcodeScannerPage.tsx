import { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Quagga, { type QuaggaJSResultObject } from '@ericblade/quagga2';
import { Barcode, CheckCircle2, MapPin, PackagePlus, Plus, ScanLine } from 'lucide-react';
import { toast } from 'sonner';
import { barcodeApi, type BarcodeLookupResponse } from '../../api/barcode.api';
import { categoriesApi, productsApi, uomsApi, type ProductDto } from '../../api/wms.api';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { Select } from '../../components/ui/Select';

interface NativeBarcodeDetectorResult {
  rawValue: string;
  format: string;
}

interface NativeBarcodeDetector {
  detect(source: CanvasImageSource): Promise<NativeBarcodeDetectorResult[]>;
}

interface NativeBarcodeDetectorConstructor {
  new (options?: { formats?: string[] }): NativeBarcodeDetector;
  getSupportedFormats?: () => Promise<string[]>;
}

declare global {
  interface Window {
    BarcodeDetector?: NativeBarcodeDetectorConstructor;
  }
}

interface ScannedProduct {
  barcode: string;
  sku?: string;
  name: string;
  status: 'existing' | 'new';
}

interface NewProductForm {
  sku: string;
  productName: string;
  categoryId: string;
  baseUomId: string;
}

const defaultNewProduct: NewProductForm = {
  sku: '',
  productName: '',
  categoryId: '',
  baseUomId: '',
};

const formatNumber = (value: number | null | undefined) =>
  value === null || value === undefined ? 'Chưa có' : new Intl.NumberFormat('vi-VN').format(value);

const makeSkuFromBarcode = (barcode: string) => `SP-${barcode.replace(/\D/g, '').slice(-8) || Date.now()}`;

const isValidEan13 = (code: string) => {
  if (!/^\d{13}$/.test(code)) return false;
  const digits = code.split('').map(Number);
  const checksum = digits.slice(0, 12).reduce((sum, digit, index) => sum + digit * (index % 2 === 0 ? 1 : 3), 0);
  return (10 - (checksum % 10)) % 10 === digits[12];
};

const normalizeDetectedBarcode = (value?: string | null) => {
  const code = value?.trim() ?? '';
  if (!code) return null;
  if (/^\d{13}$/.test(code)) return isValidEan13(code) ? code : null;
  if (/^\d{8}$/.test(code) || /^\d{12}$/.test(code) || /^[A-Z0-9-]{4,32}$/i.test(code)) return code;
  return null;
};

const BarcodeScannerPage = () => {
  const scannerTargetRef = useRef<HTMLDivElement | null>(null);
  const lastScannedRef = useRef('');
  const detectionBufferRef = useRef<string[]>([]);
  const queryClient = useQueryClient();
  const [barcodeValue, setBarcodeValue] = useState('');
  const [lookupResult, setLookupResult] = useState<BarcodeLookupResponse | null>(null);
  const [scannedProducts, setScannedProducts] = useState<ScannedProduct[]>([]);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newProduct, setNewProduct] = useState<NewProductForm>(defaultNewProduct);
  const [scannerError, setScannerError] = useState<string | null>(null);
  const [scannerStatus, setScannerStatus] = useState('Đang khởi động camera...');

  const categoriesQuery = useQuery({
    queryKey: ['scanner-categories'],
    queryFn: () => categoriesApi.list({ page: 1, pageSize: 100, isActive: true }),
    enabled: isCreateOpen,
  });

  const uomsQuery = useQuery({
    queryKey: ['scanner-uoms'],
    queryFn: () => uomsApi.list(true),
    enabled: isCreateOpen,
  });

  const openCreateProductModal = (barcode: string) => {
    setNewProduct({
      sku: makeSkuFromBarcode(barcode),
      productName: '',
      categoryId: '',
      baseUomId: '',
    });
    setIsCreateOpen(true);
  };

  const lookupMutation = useMutation({
    mutationFn: (value: string) => barcodeApi.lookup(value.trim()),
    onSuccess: (result, value) => {
      const cleanValue = value.trim();
      setLookupResult(result);
      setBarcodeValue(cleanValue);

      if (result.found) {
        toast.success('Đã tìm thấy thông tin sản phẩm từ barcode.');
        return;
      }

      toast.warning(result.errorMessage || 'Barcode chưa có trong WMS. Vui lòng tạo sản phẩm mới.');
      openCreateProductModal(cleanValue);
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : 'Không thể tra cứu barcode.');
    },
  });

  const createProductMutation = useMutation({
    mutationFn: async () => {
      const barcode = barcodeValue.trim();
      const sku = newProduct.sku.trim();
      const productName = newProduct.productName.trim();
      const baseUomId = Number(newProduct.baseUomId);
      const categoryId = newProduct.categoryId ? Number(newProduct.categoryId) : null;

      if (!barcode) throw new Error('Barcode không được để trống.');
      if (!sku) throw new Error('Mã SKU không được để trống.');
      if (!productName) throw new Error('Tên sản phẩm không được để trống.');
      if (!baseUomId) throw new Error('Vui lòng chọn đơn vị tính.');

      return productsApi.create({
        sku,
        barcode,
        productName,
        categoryId,
        baseUomId,
        minStockQty: 0,
        maxStockQty: 0,
        reorderPoint: 0,
        weight: null,
        dimensions: null,
        isLotTracked: false,
        isSerialTracked: false,
        shelfLifeDays: null,
        imageUrl: null,
      });
    },
    onSuccess: (product: ProductDto) => {
      const result: BarcodeLookupResponse = {
        found: true,
        productId: product.id,
        sku: product.sku,
        productName: product.productName,
        qtyAvailable: 0,
        unitPrice: null,
        primaryLocationCode: null,
        uomCode: product.baseUomCode,
        locationId: null,
        locationCode: null,
        locationType: null,
        errorMessage: null,
      };

      setLookupResult(result);
      setScannedProducts((current) => [
        {
          barcode: barcodeValue,
          sku: product.sku,
          name: product.productName,
          status: 'existing',
        },
        ...current.filter((item) => item.barcode !== barcodeValue),
      ]);
      setIsCreateOpen(false);
      setNewProduct(defaultNewProduct);
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success('Đã tạo sản phẩm mới từ barcode.');
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : 'Tạo sản phẩm từ barcode thất bại.');
    },
  });

  useEffect(() => {
    if (!scannerTargetRef.current) return undefined;
    let nativeScanTimer: number | undefined;

    const handleDetectedBarcode = (rawValue?: string | null) => {
      const value = normalizeDetectedBarcode(rawValue);
      if (!value || value === lastScannedRef.current) return;

      detectionBufferRef.current = [...detectionBufferRef.current.slice(-2), value];
      const isStable = detectionBufferRef.current.filter((item) => item === value).length >= 2 || isValidEan13(value);
      if (!isStable) return;

      lastScannedRef.current = value;
      setBarcodeValue(value);
      setScannerStatus(`Đã đọc barcode ${value}, đang tra cứu...`);
      lookupMutation.mutate(value);
    };

    const startNativeBarcodeDetector = async () => {
      if (!window.BarcodeDetector || !scannerTargetRef.current) {
        setScannerStatus('Đang quét bằng engine barcode 1D.');
        return;
      }

      try {
        const supportedFormats = await window.BarcodeDetector.getSupportedFormats?.();
        const preferredFormats = ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39'];
        const formats = supportedFormats?.length ? preferredFormats.filter((format) => supportedFormats.includes(format)) : preferredFormats;
        const detector = new window.BarcodeDetector({ formats: formats.length ? formats : preferredFormats });

        const scanFrame = async () => {
          const video = scannerTargetRef.current?.querySelector('video');
          if (!video || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
            nativeScanTimer = window.setTimeout(scanFrame, 250);
            return;
          }

          try {
            const results = await detector.detect(video);
            const result = results.find((item) => normalizeDetectedBarcode(item.rawValue));
            if (result) handleDetectedBarcode(result.rawValue);
          } catch {
            // Native detector can fail on an individual frame; keep scanning.
          } finally {
            nativeScanTimer = window.setTimeout(scanFrame, 180);
          }
        };

        setScannerStatus('Đang quét bằng BarcodeDetector và engine barcode 1D.');
        nativeScanTimer = window.setTimeout(scanFrame, 500);
      } catch {
        setScannerStatus('Đang quét bằng engine barcode 1D.');
      }
    };

    const onDetected = (result: QuaggaJSResultObject) => {
      handleDetectedBarcode(result.codeResult?.code);
    };

    void Quagga.init(
      {
        inputStream: {
          type: 'LiveStream',
          target: scannerTargetRef.current,
          constraints: {
            facingMode: 'environment',
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          area: {
            top: '18%',
            right: '4%',
            left: '4%',
            bottom: '18%',
            borderColor: '#2563eb',
            borderWidth: 2,
            backgroundColor: 'rgba(37, 99, 235, 0.08)',
          },
          willReadFrequently: true,
        },
        locator: {
          halfSample: false,
          patchSize: 'large',
        },
        decoder: {
          readers: ['ean_reader', 'ean_8_reader', 'upc_reader', 'upc_e_reader', 'code_128_reader', 'code_39_reader'],
        },
        locate: true,
        numOfWorkers: navigator.hardwareConcurrency ? Math.min(navigator.hardwareConcurrency, 4) : 2,
        frequency: 12,
        canvas: {
          createOverlay: true,
        },
      },
      (error) => {
        if (error) {
          setScannerError('Không mở được camera. Vui lòng kiểm tra quyền camera hoặc thử nhập barcode thủ công.');
          toast.error('Không mở được camera để quét barcode.');
          return;
        }

        setScannerError(null);
        setScannerStatus('Đang quét barcode. Giữ mã vạch ngang trong khung xanh.');
        Quagga.onDetected(onDetected);
        Quagga.start();
        void startNativeBarcodeDetector();
      }
    );

    return () => {
      if (nativeScanTimer) window.clearTimeout(nativeScanTimer);
      Quagga.offDetected(onDetected);
      void Quagga.stop().catch(() => undefined);
    };
    // Scanner chỉ khởi tạo một lần khi vào trang; callback mutation dùng instance hiện tại.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const productName = lookupResult?.productName || `Sản phẩm mới ${barcodeValue || ''}`.trim();
  const canAdd = Boolean(barcodeValue.trim() && lookupResult);
  const categoryOptions = [
    { value: '', label: 'Không chọn' },
    ...(categoriesQuery.data?.items.map((item) => ({ value: String(item.id), label: `${item.code} - ${item.name}` })) ?? []),
  ];
  const uomOptions = uomsQuery.data?.map((item) => ({ value: String(item.id), label: `${item.code} - ${item.name}` })) ?? [];

  const handleManualLookup = () => {
    const value = barcodeValue.trim();
    if (!value) {
      toast.error('Vui lòng nhập barcode cần tra cứu.');
      return;
    }

    lastScannedRef.current = value;
    lookupMutation.mutate(value);
  };

  const addToManagement = () => {
    if (!canAdd || !lookupResult) return;

    if (!lookupResult.found) {
      openCreateProductModal(barcodeValue);
      return;
    }

    setScannedProducts((current) => [
      {
        barcode: barcodeValue,
        sku: lookupResult.sku ?? undefined,
        name: productName,
        status: 'existing',
      },
      ...current.filter((item) => item.barcode !== barcodeValue),
    ]);
    toast.success('Đã thêm vào danh sách sản phẩm đã quét.');
  };

  return (
    <div>
      <PageHeader
        title="Máy quét barcode sản phẩm"
        description="Dùng camera để quét mã vạch, tra cứu thông tin sản phẩm từ backend WMS và tạo sản phẩm mới nếu barcode chưa tồn tại."
        actions={
          <Button leftIcon={<PackagePlus size={16} />} disabled={!canAdd} onClick={addToManagement}>
            Thêm vào trang quản lý sản phẩm
          </Button>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(360px,0.8fr)]">
        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-800">Camera scanner</h2>
              <p className="text-sm text-slate-500">Đưa mã vạch EAN-13 nằm ngang, đủ sáng và chiếm gần hết khung màu xanh.</p>
            </div>
            <ScanLine className="text-blue-600" size={28} />
          </div>
          <div
            ref={scannerTargetRef}
            className="min-h-[320px] overflow-hidden rounded-xl border border-slate-200 bg-slate-950 [&_canvas]:absolute [&_canvas]:inset-0 [&_canvas]:h-full [&_canvas]:w-full [&_video]:h-full [&_video]:min-h-[320px] [&_video]:w-full [&_video]:object-cover"
          />
          {scannerError ? <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{scannerError}</p> : null}
          <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">{scannerStatus}</p>
          <p className="mt-3 rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
            Nếu camera laptop không bắt được barcode chai nước, nhập thủ công mã 8935005801111 ở ô bên dưới để tra cứu đúng sản phẩm đã lưu.
          </p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <Input
              label="Nhập barcode thủ công"
              placeholder="VD: 8934673900013"
              value={barcodeValue}
              onChange={(event) => setBarcodeValue(event.target.value)}
              leftIcon={<Barcode size={18} />}
            />
            <div className="flex items-end">
              <Button isLoading={lookupMutation.isPending} onClick={handleManualLookup}>
                Tra cứu
              </Button>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card p-5">
            <h2 className="mb-4 text-lg font-semibold text-slate-800">Kết quả tra cứu</h2>
            {lookupResult ? (
              <div className="space-y-4">
                <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
                  <div className="text-xs font-semibold uppercase text-blue-700">Barcode</div>
                  <div className="mt-1 font-mono text-lg font-bold text-slate-900">{barcodeValue}</div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-800">
                    <CheckCircle2 className={lookupResult.found ? 'text-emerald-600' : 'text-amber-600'} size={18} />
                    {lookupResult.found ? 'Sản phẩm đã tồn tại' : 'Sản phẩm chưa tồn tại'}
                  </div>
                  <div className="text-xl font-bold text-slate-900">{productName}</div>
                  <div className="mt-3 grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
                    <span>
                      SKU: <b>{lookupResult.sku || 'Chưa có'}</b>
                    </span>
                    <span>
                      ĐVT: <b>{lookupResult.uomCode || 'Chưa có'}</b>
                    </span>
                    <span>
                      Tồn khả dụng: <b>{formatNumber(lookupResult.qtyAvailable)}</b>
                    </span>
                    <span>
                      Đơn giá: <b>{formatNumber(lookupResult.unitPrice)}</b>
                    </span>
                  </div>
                  <div className="mt-3 flex items-start gap-2 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
                    <MapPin size={16} className="mt-0.5 text-slate-500" />
                    <div>
                      <div>
                        Vị trí ưu tiên: <b>{lookupResult.primaryLocationCode || lookupResult.locationCode || 'Chưa có'}</b>
                      </div>
                      <div>
                        Loại vị trí: <b>{lookupResult.locationType || 'Chưa có'}</b>
                      </div>
                    </div>
                  </div>
                  {lookupResult.errorMessage ? (
                    <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-700">{lookupResult.errorMessage}</p>
                  ) : null}
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
                Chưa có barcode nào được quét.
              </div>
            )}
          </div>

          <div className="card p-5">
            <h2 className="mb-4 text-lg font-semibold text-slate-800">Sản phẩm đã quét</h2>
            <div className="space-y-2">
              {scannedProducts.length ? (
                scannedProducts.map((item) => (
                  <div key={item.barcode} className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
                    <div>
                      <div className="font-semibold text-slate-800">{item.name}</div>
                      <div className="font-mono text-xs text-slate-500">{item.barcode}</div>
                    </div>
                    <span className={item.status === 'existing' ? 'badge bg-emerald-50 text-emerald-700' : 'badge bg-amber-50 text-amber-700'}>
                      {item.status === 'existing' ? 'Đã tồn tại' : 'Cần tạo mới'}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-sm text-slate-500">Danh sách đang trống.</div>
              )}
            </div>
          </div>
        </div>
      </div>

      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Tạo sản phẩm mới từ barcode"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsCreateOpen(false)}>
              Hủy
            </Button>
            <Button leftIcon={<Plus size={16} />} onClick={() => createProductMutation.mutate()} isLoading={createProductMutation.isPending}>
              Tạo sản phẩm
            </Button>
          </>
        }
      >
        <div className="grid gap-4">
          <Input label="Barcode" value={barcodeValue} readOnly />
          <Input
            label="SKU"
            required
            value={newProduct.sku}
            onChange={(event) => setNewProduct((current) => ({ ...current, sku: event.target.value }))}
          />
          <Input
            label="Tên sản phẩm"
            required
            placeholder="VD: Nước suối 500ml"
            value={newProduct.productName}
            onChange={(event) => setNewProduct((current) => ({ ...current, productName: event.target.value }))}
          />
          <Select
            label="Danh mục"
            options={categoryOptions}
            value={newProduct.categoryId}
            onChange={(event) => setNewProduct((current) => ({ ...current, categoryId: event.target.value }))}
          />
          <Select
            label="Đơn vị tính"
            required
            options={uomOptions}
            placeholder={uomsQuery.isLoading ? 'Đang tải đơn vị tính...' : 'Chọn đơn vị tính'}
            value={newProduct.baseUomId}
            onChange={(event) => setNewProduct((current) => ({ ...current, baseUomId: event.target.value }))}
          />
          <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
            Mã vạch ngoài thực tế không tự cung cấp tên sản phẩm. Sau khi nhập thông tin tối thiểu, hệ thống sẽ tạo sản phẩm thật trong WMS với barcode này.
          </p>
        </div>
      </Modal>
    </div>
  );
};

export default BarcodeScannerPage;
